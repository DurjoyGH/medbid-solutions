// components/admin/discounts/CouponDialog.jsx — create or edit one coupon.
import { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { AdminBtn, AdminField, AdminInput, AdminSelect, AdminTextarea } from '@/components/admin/AdminShared';
import Modal from '@/components/ui/Modal';
import { COUPON_LIMITS, parseCouponInput } from '@/lib/coupons/rules';

const EMPTY = { code: '', type: 'Percentage', value: '', minOrder: '', usageLimit: '', maxUsagePerCustomer: '', validFrom: '', validUntil: '', description: '', status: 'Active' };
const text = (n) => (n ? String(n) : '');

const fromCoupon = (c) => ({
  code: c.code, type: c.type, value: text(c.value), minOrder: text(c.minOrder), usageLimit: text(c.usageLimit), maxUsagePerCustomer: text(c.maxUsagePerCustomer),
  validFrom: c.validFrom, validUntil: c.validUntil, description: c.description, status: c.status,
});

/** `coupon` is the coupon being edited, or null for a new one. */
export default function CouponDialog({ coupon, onClose, onSaved }) {
  const [form, setForm] = useState(() => (coupon ? fromCoupon(coupon) : EMPTY));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: field === 'code' ? e.target.value.toUpperCase() : e.target.value }));
  const invalid = (field) => (errors[field] ? { 'aria-invalid': 'true' } : {});

  const submit = async (e) => {
    e.preventDefault();
    const { errors: found } = parseCouponInput(form, { keepCode: coupon?.code });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await (coupon ? axios.put(`/api/admin/coupons/${coupon.id}`, form) : axios.post('/api/admin/coupons', form));
      toast.success(coupon ? 'Coupon saved.' : 'Coupon created.');
      onSaved();
    } catch (err) {
      setErrors(err.response?.data?.errors || {});
      toast.error(err.response?.data?.errors ? 'Please fix the highlighted fields.' : err.response?.data?.message || 'Could not save the coupon.');
    } finally {
      setSaving(false);
    }
  };

  const percentage = form.type === 'Percentage';

  return (
    <Modal
      open
      onClose={onClose}
      size="md"
      title={coupon ? 'Edit coupon' : 'Create coupon'}
      footer={
        <>
          <AdminBtn variant="ghost" onClick={onClose}>Cancel</AdminBtn>
          <AdminBtn type="submit" form="coupon-form" disabled={saving}>{saving ? 'Saving…' : coupon ? 'Save changes' : 'Create coupon'}</AdminBtn>
        </>
      }
    >
      <form id="coupon-form" onSubmit={submit} noValidate className="space-y-4">
        <AdminField
          label="Coupon code"
          required
          error={errors.code}
          hint={coupon?.codeLocked ? 'The code is fixed because customers have already seen or used it.' : 'Customers type this at checkout, e.g. LAUNCH20.'}
        >
          <AdminInput value={form.code} onChange={set('code')} maxLength={30} disabled={coupon?.codeLocked} autoComplete="off" spellCheck={false} placeholder="LAUNCH20" {...invalid('code')} />
        </AdminField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="Discount type" error={errors.type}>
            <AdminSelect value={form.type} onChange={set('type')} className="w-full">
              <option value="Percentage">Percentage (%)</option>
              <option value="Fixed">Fixed amount (৳)</option>
            </AdminSelect>
          </AdminField>
          <AdminField label={percentage ? 'Discount (%)' : 'Discount (৳)'} required error={errors.value}>
            <AdminInput type="number" inputMode="decimal" min="0" max={percentage ? 100 : COUPON_LIMITS.fixedMax} step="any" value={form.value} onChange={set('value')} placeholder={percentage ? '10' : '120'} {...invalid('value')} />
          </AdminField>
        </div>

        <AdminField label="Minimum order (৳)" error={errors.minOrder} hint="Leave empty for no minimum.">
          <AdminInput type="number" inputMode="numeric" min="0" value={form.minOrder} onChange={set('minOrder')} placeholder="0" {...invalid('minOrder')} />
        </AdminField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="Total uses" error={errors.usageLimit} hint="Empty or 0 = no limit.">
            <AdminInput type="number" inputMode="numeric" min="0" step="1" value={form.usageLimit} onChange={set('usageLimit')} placeholder="0" {...invalid('usageLimit')} />
          </AdminField>
          <AdminField label="Uses per customer" error={errors.maxUsagePerCustomer} hint="Counted for signed-in customers.">
            <AdminInput type="number" inputMode="numeric" min="0" step="1" value={form.maxUsagePerCustomer} onChange={set('maxUsagePerCustomer')} placeholder="0" {...invalid('maxUsagePerCustomer')} />
          </AdminField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="Valid from" error={errors.validFrom} hint="Empty = starts now.">
            <AdminInput type="date" value={form.validFrom} onChange={set('validFrom')} {...invalid('validFrom')} />
          </AdminField>
          <AdminField label="Valid until" required error={errors.validUntil} hint="This whole day counts.">
            <AdminInput type="date" value={form.validUntil} min={form.validFrom || undefined} onChange={set('validUntil')} {...invalid('validUntil')} />
          </AdminField>
        </div>

        <AdminField label="Note" error={errors.description} hint="For your team only. Customers never see it.">
          <AdminTextarea rows={2} value={form.description} onChange={set('description')} maxLength={COUPON_LIMITS.description} placeholder="What is this coupon for?" {...invalid('description')} />
        </AdminField>

        <AdminField label="Status" error={errors.status} hint="Inactive coupons cannot be used, whatever their dates.">
          <AdminSelect value={form.status} onChange={set('status')} className="w-full">
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </AdminSelect>
        </AdminField>
      </form>
    </Modal>
  );
}
