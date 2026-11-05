// pages/admin/settings.js
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminField,
  AdminInput,
  SectionTitle,
  AdminLoading
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Save, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { initialSettings, integrationStatus } from '@/data/admin/settingsData';
import axios from 'axios';

const TABS = ['general', 'tax-currency', 'orders-shipping', 'notifications', 'integrations', 'maintenance'];
const TAB_LABELS = {
  'general': 'General',
  'tax-currency': 'Tax & Currency',
  'orders-shipping': 'Orders & Shipping',
  'notifications': 'Notifications',
  'integrations': 'Integrations',
  'maintenance': 'Maintenance',
};

// NOTE (MVP Step 1 — Frontend): Local state only, seeded with mock values —
// nothing persists across a refresh, and saving here does not change how
// any other page in the app currently behaves. Two specific gaps worth
// prioritizing in Step 2/3: (1) `maintenanceMode` already has a real public
// consumer (AnnouncementBar.jsx), so it's the highest-value field to wire
// first; (2) `cancellationWindowHours` and `freeShippingThreshold` are
// currently hardcoded in several other files rather than read from any
// settings source — persisting and re-wiring those is real, valuable work,
// not just plumbing.
export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState(initialSettings);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get('/api/admin/settings');
        // Merge with initialSettings to ensure all nested keys exist
        setSettings((prev) => ({
          ...prev,
          general: { ...prev.general, ...res.data.general },
          taxCurrency: { ...prev.taxCurrency, ...res.data.taxCurrency },
          ordersShipping: { ...prev.ordersShipping, ...res.data.ordersShipping },
          notifications: { ...prev.notifications, ...res.data.notifications },
          maintenance: { ...prev.maintenance, ...res.data.maintenance },
        }));
      } catch (err) {
        toast.error('Failed to load settings.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const updateSection = (section, field, value) => {
    setSettings((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  };

  const handleSave = async (section, label) => {
    const toastId = toast.loading(`Saving ${label} settings...`);
    try {
      await axios.put('/api/admin/settings', {
        section,
        data: settings[section]
      });
      toast.success(`${label} settings saved successfully.`, { id: toastId });
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to save ${label} settings.`, { id: toastId });
    }
  };

  if (isLoading) return <AdminLoading />;

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-3xl space-y-6">
        <AdminPageHeader title="Settings" subtitle="Platform-wide configuration" />

        <div className="flex overflow-x-auto border-b border-[#272930]/20 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`flex-shrink-0 whitespace-nowrap px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] transition ${
                activeTab === t ? 'border-b border-[#272930]/20 bg-black text-white' : 'text-black/50 hover:bg-black/5 hover:text-black'
              }`}
              style={activeTab === t ? { marginBottom: '-2px' } : {}}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>

        {/* ---------------- General ---------------- */}
        {activeTab === 'general' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Business Contact Details</SectionTitle>
            <AdminField label="Store Name">
              <AdminInput value={settings.general.storeName} onChange={(e) => updateSection('general', 'storeName', e.target.value)} />
            </AdminField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="Support Email">
                <AdminInput type="email" value={settings.general.supportEmail} onChange={(e) => updateSection('general', 'supportEmail', e.target.value)} />
              </AdminField>
              <AdminField label="Support Phone">
                <AdminInput value={settings.general.supportPhone} onChange={(e) => updateSection('general', 'supportPhone', e.target.value)} />
              </AdminField>
            </div>
            <AdminField label="Business Address">
              <AdminInput value={settings.general.address} onChange={(e) => updateSection('general', 'address', e.target.value)} />
            </AdminField>
            <p className="text-[10px] text-black/40">Shown in the site footer, invoices, and transactional emails once wired up.</p>
            <div className="flex justify-end border-t border-[#272930]/20/10 pt-4">
              <AdminBtn onClick={() => handleSave('general', 'General')}><Save size={13} strokeWidth={1.75} /> Save General Settings</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* ---------------- Tax & Currency ---------------- */}
        {activeTab === 'tax-currency' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Currency</SectionTitle>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="Currency Code">
                <AdminInput value={settings.taxCurrency.currencyCode} onChange={(e) => updateSection('taxCurrency', 'currencyCode', e.target.value.toUpperCase())} />
              </AdminField>
              <AdminField label="Currency Symbol">
                <AdminInput value={settings.taxCurrency.currencySymbol} onChange={(e) => updateSection('taxCurrency', 'currencySymbol', e.target.value)} />
              </AdminField>
            </div>

            <SectionTitle>Tax Rules</SectionTitle>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AdminField label="Tax Name">
                <AdminInput value={settings.taxCurrency.taxName} onChange={(e) => updateSection('taxCurrency', 'taxName', e.target.value)} placeholder="e.g. VAT" />
              </AdminField>
              <AdminField label="Tax Rate (%)">
                <AdminInput type="number" value={settings.taxCurrency.taxRate} onChange={(e) => updateSection('taxCurrency', 'taxRate', Number(e.target.value))} />
              </AdminField>
            </div>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={settings.taxCurrency.pricesIncludeTax}
                onChange={(e) => updateSection('taxCurrency', 'pricesIncludeTax', e.target.checked)}
                className="accent-black"
              />
              <span className="text-[11px] uppercase tracking-[0.1em] text-black">Displayed prices already include tax</span>
            </label>

            <div className="flex justify-end border-t border-[#272930]/20/10 pt-4">
              <AdminBtn onClick={() => handleSave('taxCurrency', 'Tax & Currency')}><Save size={13} strokeWidth={1.75} /> Save Tax & Currency Settings</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* ---------------- Orders & Shipping ---------------- */}
        {activeTab === 'orders-shipping' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Order Rules</SectionTitle>

            <AdminField label="Cancellation Window (hours)">
              <AdminInput
                type="number"
                value={settings.ordersShipping.cancellationWindowHours}
                onChange={(e) => updateSection('ordersShipping', 'cancellationWindowHours', Number(e.target.value))}
              />
            </AdminField>
            <p className="text-[10px] text-black/40 mt-2">
              This controls the window of time after purchase during which a customer can cancel their order.
            </p>

            <AdminField label="Return Window (days)">
              <AdminInput
                type="number"
                value={settings.ordersShipping.returnWindowDays}
                onChange={(e) => updateSection('ordersShipping', 'returnWindowDays', Number(e.target.value))}
              />
            </AdminField>

            <SectionTitle>Shipping & Inventory</SectionTitle>
            <AdminField label={`Free Shipping Threshold (${settings.taxCurrency.currencySymbol})`}>
              <AdminInput
                type="number"
                value={settings.ordersShipping.freeShippingThreshold}
                onChange={(e) => updateSection('ordersShipping', 'freeShippingThreshold', Number(e.target.value))}
              />
            </AdminField>
            <p className="text-[10px] text-black/40">
              Orders above this amount will automatically qualify for free shipping.
            </p>

            <AdminField label="Low Stock Threshold (units)">
              <AdminInput
                type="number"
                value={settings.ordersShipping.lowStockThreshold}
                onChange={(e) => updateSection('ordersShipping', 'lowStockThreshold', Number(e.target.value))}
              />
            </AdminField>
            <p className="text-[10px] text-black/40">Matches the 15-unit threshold used to compute "Low Stock" across Products, Dashboard, and Analytics.</p>

            <div className="flex justify-end border-t border-[#272930]/20/10 pt-4">
              <AdminBtn onClick={() => handleSave('ordersShipping', 'Orders & Shipping')}><Save size={13} strokeWidth={1.75} /> Save Order & Shipping Settings</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* ---------------- Notifications ---------------- */}
        {activeTab === 'notifications' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Admin Alert Preferences</SectionTitle>
            {[
              { key: 'newOrderAlerts', label: 'New order placed' },
              { key: 'refundAlerts', label: 'Refund / cancellation processed' },
              { key: 'lowStockAlerts', label: 'Product falls below low-stock threshold' },
              { key: 'newCustomerAlerts', label: 'New customer registers' },
            ].map((item) => (
              <label key={item.key} className="flex cursor-pointer items-start gap-2">
                <input
                  type="checkbox"
                  checked={settings.notifications[item.key]}
                  onChange={(e) => updateSection('notifications', item.key, e.target.checked)}
                  className="mt-0.5 accent-black"
                />
                <span className="text-[12px] text-black">{item.label}</span>
              </label>
            ))}

            <AdminField label="Alert Recipients (comma-separated emails)">
              <AdminInput
                value={settings.notifications.alertRecipients}
                onChange={(e) => updateSection('notifications', 'alertRecipients', e.target.value)}
              />
            </AdminField>
            <p className="text-[10px] text-black/40 break-words">
              These toggles control which alerts are sent out to the provided recipients list above.
            </p>

            <div className="flex justify-end border-t border-[#272930]/20/10 pt-4">
              <AdminBtn onClick={() => handleSave('notifications', 'Notification')}><Save size={13} strokeWidth={1.75} /> Save Notification Settings</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* ---------------- Integrations (read-only) ---------------- */}
        {activeTab === 'integrations' && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-[#272930]/20 bg-white p-4 text-[11px] leading-relaxed text-black/60">
              Integration credentials live in environment variables, not this UI — API keys should never be editable
              (or visible) from an admin panel. This is a status check only.
            </div>
            {integrationStatus.map((i) => (
              <AdminCard key={i.name} className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <div>
                  <p className="font-bold text-black">{i.name}</p>
                  <p className="mt-1 text-[11px] text-black/50">{i.detail}</p>
                </div>
                <span className={`flex flex-shrink-0 items-center gap-1.5 text-[11px] font-bold ${i.status === 'Connected' ? 'text-[#2E6B34]' : 'text-black/40'}`}>
                  {i.status === 'Connected' ? <CheckCircle2 size={14} strokeWidth={1.75} /> : <XCircle size={14} strokeWidth={1.75} />}
                  {i.status}
                </span>
              </AdminCard>
            ))}
          </div>
        )}

        {/* ---------------- Maintenance ---------------- */}
        {activeTab === 'maintenance' && (
          <AdminCard className="space-y-5">
            <SectionTitle>Maintenance Mode</SectionTitle>
            <div className="flex items-start gap-2.5 border-2 border-dashed border-[#272930]/20 bg-white p-4 text-[11px] leading-relaxed text-black/60">
              <AlertTriangle size={14} strokeWidth={1.75} className="mt-0.5 flex-shrink-0 text-[#8A6B00]" />
              Maintenance mode immediately triggers a site-wide banner and informs customers that the store is temporarily unavailable.
            </div>

            <label className="flex cursor-pointer items-center gap-3 border border-[#272930]/20 p-4">
              <input
                type="checkbox"
                checked={settings.maintenance.maintenanceMode}
                onChange={(e) => updateSection('maintenance', 'maintenanceMode', e.target.checked)}
                className="h-4 w-4 accent-black"
              />
              <div>
                <p className="text-[12px] font-bold text-black">Enable Maintenance Mode</p>
                <p className="text-[11px] text-black/50">Shows a site-wide "under maintenance" banner to all visitors.</p>
              </div>
            </label>

            {settings.maintenance.maintenanceMode && (
              <p className="border-2 border-[#B3261E]/30 bg-[#B3261E]/5 px-3 py-2 text-[11px] text-[#B3261E]">
                This would currently show live on the storefront the moment it&apos;s toggled — treat this switch with the
                same care you would in production.
              </p>
            )}

            <div className="flex justify-end border-t border-[#272930]/20/10 pt-4">
              <AdminBtn onClick={() => handleSave('maintenance', 'Maintenance')}><Save size={13} strokeWidth={1.75} /> Save Maintenance Settings</AdminBtn>
            </div>
          </AdminCard>
        )}
      </div>
    </>
  );
}

SettingsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
