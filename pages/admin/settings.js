// pages/admin/settings.js — store settings, saved one section at a time.
import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import axios from 'axios';
import { Save, Send, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { AdminPageHeader, AdminCard, AdminBtn, AdminField, AdminInput, AdminTextarea, SectionTitle, AdminLoading } from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import Spinner from '@/components/ui/Spinner';
import useConfirm from '@/hooks/useConfirm';
import { SETTINGS_SCHEMA, parseEmailList, validateSettings } from '@/lib/settings/schema';
import { DELIVERY_AREAS } from '@/lib/orders/delivery';

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'taxCurrency', label: 'Tax & Currency' },
  { id: 'ordersShipping', label: 'Orders & Shipping' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'maintenance', label: 'Maintenance' },
];

const ALERTS = [
  { key: 'newOrderAlerts', label: 'New order', hint: 'When a customer places an order.' },
  { key: 'refundAlerts', label: 'Cancellation or refund', hint: 'When an order is cancelled, returned or refunded.' },
  { key: 'lowStockAlerts', label: 'Low stock', hint: 'When a sale takes an item down to the low stock threshold.' },
  { key: 'newCustomerAlerts', label: 'New customer', hint: 'When someone registers.' },
  { key: 'contactMessageAlerts', label: 'Contact message', hint: 'When someone writes through the contact form.' },
];

function Switch({ id, label, hint, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p id={id} className="text-sm font-semibold text-ink">{label}</p>
        {hint && <p className="text-[13px] text-ink/55">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${checked ? 'bg-ink' : 'bg-ink/15'}`}
      >
        <span className={`inline-block h-5 w-5 rounded-full shadow transition-transform ${checked ? 'translate-x-6 bg-signal' : 'translate-x-1 bg-white'}`} />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const { confirmAction, ConfirmModal } = useConfirm();
  const [tab, setTab] = useState('general');
  const [saved, setSaved] = useState(null); // what the server holds
  const [form, setForm] = useState(null); // what is being edited
  const [integrations, setIntegrations] = useState([]);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null); // 'save' | 'test'
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/admin/settings');
      setSaved(data.settings);
      setForm(data.settings);
      setIntegrations(data.integrations);
      setLoadError('');
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load settings.');
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const isDirty = (section) =>
    Boolean(form && SETTINGS_SCHEMA[section]) && Object.keys(SETTINGS_SCHEMA[section]).some((field) => String(form[section][field]) !== String(saved[section][field]));

  const set = (section, field, value) => {
    setForm((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
    setErrors(({ [field]: _cleared, ...rest }) => rest);
  };

  const save = async (section) => {
    const { errors: found } = validateSettings(section, form[section]);
    setErrors(found);
    if (Object.keys(found).length) return toast.error('Please fix the highlighted fields.');

    setBusy('save');
    try {
      const { data } = await axios.put('/api/admin/settings', { section, data: form[section] });
      setSaved(data.settings);
      // Other tabs may still hold unsaved edits: refresh only this one.
      setForm((prev) => ({ ...prev, [section]: data.settings[section] }));
      toast.success('Settings saved.');
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      toast.error(err.response?.data?.message || 'Failed to save settings.');
    } finally {
      setBusy(null);
    }
  };

  const sendTest = async () => {
    setBusy('test');
    try {
      const { data } = await axios.post('/api/admin/settings/test-email');
      toast.success(`Test email accepted for ${data.delivered} of ${data.total} recipient(s). Check the inbox and spam folder.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send the test email.');
    } finally {
      setBusy(null);
    }
  };

  if (loadError) {
    return (
      <AdminCard className="mx-auto max-w-3xl">
        <p className="text-sm text-danger" role="alert">{loadError}</p>
        <AdminBtn variant="ghost" onClick={load} className="mt-3">Try again</AdminBtn>
      </AdminCard>
    );
  }
  if (!form) return <AdminLoading variant="form" />;

  const input = (section, field, { label, hint, ...props } = {}) => (
    <AdminField label={label || SETTINGS_SCHEMA[section][field].label} hint={hint} error={errors[field]}>
      <AdminInput value={form[section][field]} onChange={(e) => set(section, field, e.target.value)} aria-invalid={Boolean(errors[field])} {...props} />
    </AdminField>
  );
  const number = (section, field, props) =>
    input(section, field, { type: 'number', inputMode: 'numeric', min: SETTINGS_SCHEMA[section][field].min, max: SETTINGS_SCHEMA[section][field].max, ...props });

  const saveBar = (section) => (
    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ink/10 pt-4">
      {isDirty(section) && (
        <>
          <span className="mr-auto text-xs font-semibold text-ochre">Unsaved changes</span>
          <AdminBtn variant="ghost" onClick={() => { setForm((prev) => ({ ...prev, [section]: saved[section] })); setErrors({}); }} disabled={Boolean(busy)}>Discard</AdminBtn>
        </>
      )}
      <AdminBtn
        disabled={!isDirty(section) || Boolean(busy)}
        aria-busy={busy === 'save' || undefined}
        onClick={() =>
          section === 'maintenance' && form.maintenance.maintenanceMode
            ? confirmAction({ title: 'Turn on maintenance mode?', message: 'Every visitor will see a maintenance banner straight away.', confirmText: 'Turn on', onConfirm: () => save(section) })
            : save(section)
        }
      >
        {busy === 'save' ? <><Spinner size={14} /> Saving…</> : <><Save size={14} aria-hidden="true" /> Save changes</>}
      </AdminBtn>
    </div>
  );

  const recipients = parseEmailList(saved.notifications.alertRecipients);

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>
      <div className="mx-auto max-w-3xl space-y-6">
        <AdminPageHeader title="Settings" subtitle="Store-wide configuration" />

        <div role="tablist" className="flex flex-wrap gap-1 border-b border-ink/10">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => { setTab(t.id); setErrors({}); }}
              className={`relative h-11 whitespace-nowrap px-3 text-sm font-semibold transition-colors ${tab === t.id ? 'text-ink after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t after:bg-signal' : 'text-ink/55 hover:text-ink'}`}
            >
              {t.label}
              {isDirty(t.id) && <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-ochre" aria-label="unsaved changes" />}
            </button>
          ))}
        </div>

        {tab === 'general' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Business details</SectionTitle>
            {input('general', 'storeName', { hint: 'Used in the footer and as the sender name of emails.' })}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {input('general', 'supportEmail', { type: 'email', hint: 'Shown to customers; replies to store emails go here.' })}
              {input('general', 'supportPhone', { type: 'tel' })}
            </div>
            {input('general', 'address')}
            <p className="text-xs text-ink/50">Shown in the footer, on the contact page and in emails. Leave a contact field blank to keep the default.</p>
            {saveBar('general')}
          </AdminCard>
        )}

        {tab === 'taxCurrency' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Currency</SectionTitle>
            <p className="rounded-lg bg-mist px-4 py-3 text-sm text-ink/70">Bangladeshi Taka (BDT, ৳). The store sells in one currency, so it cannot be changed here.</p>
            <SectionTitle>Tax</SectionTitle>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {input('taxCurrency', 'taxName', { maxLength: 20 })}
              {number('taxCurrency', 'taxRate', { label: 'Tax rate (%)', step: '0.01' })}
            </div>
            <Switch
              id="tax-included"
              label="Prices already include tax"
              hint="When off, tax is added at checkout and shown as its own line."
              checked={form.taxCurrency.pricesIncludeTax}
              onChange={(v) => set('taxCurrency', 'pricesIncludeTax', v)}
            />
            {saveBar('taxCurrency')}
          </AdminCard>
        )}

        {tab === 'ordersShipping' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Order rules</SectionTitle>
            {number('ordersShipping', 'cancellationWindowHours', { label: 'Cancellation window (hours)', hint: 'How long a customer can cancel an order that has not shipped. 0 turns it off.' })}
            {number('ordersShipping', 'returnWindowDays', { label: 'Return window (days)', hint: 'Saved for your records. Online return requests are not built yet, so it is not enforced.' })}
            <SectionTitle>Delivery charges and days</SectionTitle>
            <div className="space-y-4">
              {DELIVERY_AREAS.map((area) => (
                <fieldset key={area.key} className="rounded-lg border border-ink/10 px-4 pb-4">
                  <legend className="px-1 text-sm font-semibold text-ink">{area.label}</legend>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {number('ordersShipping', area.feeField, { label: 'Charge (৳)' })}
                    {input('ordersShipping', area.daysField, { label: 'Delivery days', maxLength: 7, placeholder: '2–3' })}
                  </div>
                </fieldset>
              ))}
              <p className="text-xs text-ink/50">Savar, Dhamrai, Keraniganj, Nawabganj and Dohar count as outside Dhaka city. New values apply to new orders only.</p>
            </div>
            <SectionTitle>Free shipping and stock</SectionTitle>
            {number('ordersShipping', 'freeShippingThreshold', { label: 'Free shipping from (৳)', hint: 'Orders worth this much or more (after discounts) ship free, in every area. 0 turns it off.' })}
            {number('ordersShipping', 'lowStockThreshold', { label: 'Low stock threshold (units)', hint: 'Used for the "Low stock" label, dashboard, analytics and low stock alerts.' })}
            {saveBar('ordersShipping')}
          </AdminCard>
        )}

        {tab === 'notifications' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Store alert emails</SectionTitle>
            <div className="divide-y divide-ink/10">
              {ALERTS.map(({ key, label, hint }) => (
                <Switch key={key} id={`alert-${key}`} label={label} hint={hint} checked={form.notifications[key]} onChange={(v) => set('notifications', key, v)} />
              ))}
            </div>
            <AdminField label="Send alerts to" error={errors.alertRecipients} hint="Up to 10 email addresses, separated by commas.">
              <AdminTextarea rows={2} value={form.notifications.alertRecipients} onChange={(e) => set('notifications', 'alertRecipients', e.target.value)} aria-invalid={Boolean(errors.alertRecipients)} placeholder="owner@example.com, orders@example.com" />
            </AdminField>
            {recipients.length === 0 && (
              <p className="flex items-start gap-2 rounded-lg bg-signal/20 px-4 py-3 text-[13px] text-ink">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" /> No recipients saved, so no alerts are being sent.
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <AdminBtn variant="ghost" onClick={sendTest} disabled={Boolean(busy) || recipients.length === 0 || isDirty('notifications')}>
                {busy === 'test' ? <><Spinner size={14} /> Sending…</> : <><Send size={14} aria-hidden="true" /> Send test email</>}
              </AdminBtn>
              {isDirty('notifications') && <span className="text-xs text-ink/55">Save first to test.</span>}
            </div>
            {saveBar('notifications')}
          </AdminCard>
        )}

        {tab === 'integrations' && (
          <div className="space-y-3">
            <p className="text-sm text-ink/55">Keys live in the server&apos;s environment and are never shown here. &quot;Configured&quot; means the keys are set, not that the service was tested.</p>
            {integrations.map((i) => (
              <AdminCard key={i.name} className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-ink">{i.name}</p>
                  <p className="text-[13px] text-ink/55">{i.detail}</p>
                </div>
                <span className={`flex shrink-0 items-center gap-1.5 text-[13px] font-semibold ${i.configured ? 'text-success' : 'text-ink/45'}`}>
                  {i.configured ? <CheckCircle2 size={15} aria-hidden="true" /> : <XCircle size={15} aria-hidden="true" />}
                  {i.configured ? 'Configured' : 'Not configured'}
                </span>
              </AdminCard>
            ))}
          </div>
        )}

        {tab === 'maintenance' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Maintenance mode</SectionTitle>
            <Switch
              id="maintenance-mode"
              label="Show maintenance banner"
              hint="Tells visitors some features may be unavailable. It does not block orders."
              checked={form.maintenance.maintenanceMode}
              onChange={(v) => set('maintenance', 'maintenanceMode', v)}
            />
            {saveBar('maintenance')}
          </AdminCard>
        )}
        <ConfirmModal />
      </div>
    </>
  );
}

SettingsPage.getLayout = (page) => <RequireAdmin><AdminLayout>{page}</AdminLayout></RequireAdmin>;

export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
