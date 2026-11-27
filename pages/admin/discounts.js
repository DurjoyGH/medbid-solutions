// pages/admin/discounts.js
import { useState, useMemo, useEffect } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import useConfirm from '@/hooks/useConfirm';
import AnnounceButton from '@/components/admin/AnnounceButton';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminSearch,
  AdminTable,
  Td,
  StatusBadge,
  AdminField,
  AdminInput,
  AdminTextarea,
  EmptyState,
  AdminLoading,
  AdminSelect,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Plus, Pencil, Trash2, X, Tag, Percent } from 'lucide-react';
import { getEffectiveStatus } from '@/data/admin/couponsData';
import axios from 'axios';

const emptyForm = {
  code: '', type: 'Percentage', value: '', minOrder: '', usageLimit: '', maxUsagePerCustomer: '',
  validFrom: '', validUntil: '', description: '', status: 'Active',
};

// NOTE (MVP Step 1 — Frontend): Local state only, seeded with mock coupons
// — nothing persists across a refresh. Real persistence matching the DB
// Design doc's coupons table (with coupon_usages tracked separately per
// customer/order) is Step 2 (Database) / Step 3 (Backend).
export default function DiscountsPage() {
  const { confirmDelete, confirmAction, ConfirmModal } = useConfirm();
  const [coupons, setCoupons] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setIsLoading(true);
      const res = await axios.get('/api/admin/coupons');
      setCoupons(res.data);
    } catch (error) {
      console.error('Error fetching coupons:', error);
      toast.error('Failed to load coupons.');
    } finally {
      setIsLoading(false);
    }
  };

  const withStatus = useMemo(
    () => coupons.map((c) => ({ ...c, effectiveStatus: getEffectiveStatus(c) })),
    [coupons]
  );

  const filtered = withStatus.filter(
    (d) => d.code.toLowerCase().includes(search.toLowerCase()) || d.description.toLowerCase().includes(search.toLowerCase())
  );

  const counts = {
    Active: withStatus.filter((d) => d.effectiveStatus === 'Active').length,
    Scheduled: withStatus.filter((d) => d.effectiveStatus === 'Scheduled').length,
    Expired: withStatus.filter((d) => d.effectiveStatus === 'Expired').length,
    Exhausted: withStatus.filter((d) => d.effectiveStatus === 'Exhausted').length,
  };

  const openNew = () => { setForm(emptyForm); setEditingId(null); setShowForm(true); };
  const openEdit = (d) => {
    setForm({
      ...d,
      value: String(d.value),
      minOrder: String(d.minOrder),
      usageLimit: String(d.usageLimit),
      maxUsagePerCustomer: String(d.maxUsagePerCustomer || ''),
    });
    setEditingId(d.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    confirmDelete(async () => {
      try {
        await axios.delete(`/api/admin/coupons/${id}`);
        setCoupons((prev) => prev.filter((d) => d.id !== id));
        toast.success('Coupon deleted.');
      } catch (error) {
        console.error('Error deleting coupon:', error);
        toast.error('Failed to delete coupon.');
      }
    });
  };

  const handleSave = async () => {
    if (!form.code.trim() || !form.value) return toast.error('Code and value are required.');
    if (!form.validUntil) return toast.error('An expiry date ("Valid Until") is required.');
    if (form.validFrom && form.validUntil && form.validFrom > form.validUntil) {
      return toast.error('"Valid From" must be before "Valid Until".');
    }

    const payload = {
      ...form,
      code: form.code.toUpperCase().trim(),
      value: Number(form.value),
      minOrder: Number(form.minOrder) || 0,
      usageLimit: Number(form.usageLimit) || 0,
      maxUsagePerCustomer: Number(form.maxUsagePerCustomer) || 0,
    };

    try {
      if (editingId) {
        await axios.put(`/api/admin/coupons/${editingId}`, payload);
        setCoupons((prev) => prev.map((d) => (d.id === editingId ? { ...d, ...payload } : d)));
      } else {
        const res = await axios.post('/api/admin/coupons', payload);
        const newCoupon = { ...payload, id: res.data._id || `cp${Date.now()}`, used: 0 };
        setCoupons((prev) => [newCoupon, ...prev]);
      }
      setShowForm(false);
      toast.success(`Coupon ${editingId ? 'updated' : 'created'}.`);
    } catch (error) {
      console.error('Error saving coupon:', error);
      toast.error(error.response?.data?.message || 'Failed to save coupon.');
    }
  };

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-6xl space-y-6">
        <AdminPageHeader
          title="Coupons & Discounts"
          subtitle={`${counts.Active} active`}
          action={<AdminBtn onClick={openNew}><Plus size={13} strokeWidth={2} /> Create Coupon</AdminBtn>}
        />

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Object.entries(counts).map(([label, value]) => (
            <AdminCard key={label} className="text-center">
              <p className="font-display font-extrabold text-xl text-black sm:text-2xl">{value}</p>
              <p className="text-xs font-semibold text-black/50 sm:text-xs sm:">{label}</p>
            </AdminCard>
          ))}
        </div>

        <AdminCard className="py-3">
          <AdminSearch value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search coupons…" />
        </AdminCard>

        {isLoading ? <AdminLoading variant="rows" /> : (
          <AdminTable headers={['Code', 'Type', 'Value', 'Min. Order', 'Used / Limit', 'Per Customer', 'Valid Until', 'Status', '']}>
            {filtered.map((d) => (
              <tr key={d.id} className="hover:bg-black/[0.02] transition">
                <Td>
                  <div className="flex items-center gap-2">
                    <Tag size={12} strokeWidth={1.75} className="text-black/40" />
                    <span className="font-mono font-bold tracking-widest text-black">{d.code}</span>
                  </div>
                </Td>
                <Td>{d.type}</Td>
                <Td>
                  {d.type === 'Percentage' ? (
                    <span className="flex items-center gap-0.5"><Percent size={11} strokeWidth={1.75} />{d.value}%</span>
                  ) : (
                    <span>৳{d.value}</span>
                  )}
                </Td>
                <Td>{d.minOrder > 0 ? `৳${d.minOrder.toLocaleString()}` : 'None'}</Td>
                <Td>
                  <div className="flex items-center gap-1">
                    <span className="text-black">{d.used}</span>
                    <span className="text-black/40">/</span>
                    <span className="text-black/60">{d.usageLimit || '∞'}</span>
                  </div>
                  {d.usageLimit > 0 && (
                    <div className="mt-1 h-1 w-24 bg-black/10">
                      <div className="h-full bg-ink" style={{ width: `${Math.min((d.used / d.usageLimit) * 100, 100)}%` }} />
                    </div>
                  )}
                </Td>
                <Td>{d.maxUsagePerCustomer > 0 ? `${d.maxUsagePerCustomer}x` : 'Unlimited'}</Td>
                <Td className="whitespace-nowrap text-black/60">{d.validUntil}</Td>
                <Td><StatusBadge status={d.effectiveStatus} /></Td>
                <Td>
                  <div className="flex gap-3">
                    {d.effectiveStatus === 'Active' && (
                      <AnnounceButton
                        endpoint={`/api/admin/coupons/${d.id}/announce`}
                        subject={`coupon ${d.code}`}
                        audience="Promotions & Offers"
                        announcedAt={d.announcedAt}
                        confirm={confirmAction}
                        onSent={(announcedAt) => setCoupons((prev) => prev.map((c) => (c.id === d.id ? { ...c, announcedAt } : c)))}
                      />
                    )}
                    <button onClick={() => openEdit(d)} className="text-black/40 hover:text-black"><Pencil size={13} strokeWidth={1.75} /></button>
                    <button onClick={() => handleDelete(d.id)} className="text-black/40 hover:text-danger"><Trash2 size={13} strokeWidth={1.75} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </AdminTable>
        )}

        {showForm && (
          <div data-lenis-prevent="true" className="fixed inset-0 z-50 overscroll-contain flex items-start justify-center overflow-y-auto bg-ink/55 p-4 pt-10">
            <div className="my-10 w-full max-w-md bg-white overflow-hidden rounded-2xl shadow-pop">
              <div className="flex items-center justify-between border-b border-ink/20 px-6 py-4">
                <h3 className="text-[13px] font-semibold text-black">
                  {editingId ? 'Edit Coupon' : 'Create Coupon'}
                </h3>
                <button onClick={() => setShowForm(false)} className="text-black/50 hover:text-black"><X size={18} /></button>
              </div>
              <div className="max-h-[75vh] space-y-4 overflow-y-auto p-6">
                <AdminField label="Coupon Code" required>
                  <AdminInput value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. LAUNCH20" />
                </AdminField>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AdminField label="Discount Type">
                    <AdminSelect value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full">
                      <option>Percentage</option>
                      <option>Fixed</option>
                    </AdminSelect>
                  </AdminField>
                  <AdminField label={form.type === 'Percentage' ? 'Value (%)' : 'Value (৳)'} required>
                    <AdminInput type="number" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} placeholder="e.g. 20" />
                  </AdminField>
                </div>

                <AdminField label="Minimum Order Value (৳)">
                  <AdminInput type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })} placeholder="0 = no minimum" />
                </AdminField>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AdminField label="Total Usage Limit">
                    <AdminInput type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} placeholder="0 = unlimited" />
                  </AdminField>
                  <AdminField label="Max Uses Per Customer">
                    <AdminInput type="number" value={form.maxUsagePerCustomer} onChange={(e) => setForm({ ...form, maxUsagePerCustomer: e.target.value })} placeholder="0 = unlimited" />
                  </AdminField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <AdminField label="Valid From">
                    <AdminInput type="date" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} />
                  </AdminField>
                  <AdminField label="Valid Until" required>
                    <AdminInput type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
                  </AdminField>
                </div>
                <p className="-mt-2 text-[10px] text-black/40">
                  Leave &quot;Valid From&quot; blank to make the coupon usable immediately. Setting a future date schedules it (shown as &quot;Scheduled&quot; until then).
                </p>

                <AdminField label="Description">
                  <AdminTextarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Internal note…" />
                </AdminField>

                <AdminField label="Status">
                  <AdminSelect value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </AdminSelect>
                </AdminField>
                <p className="-mt-2 text-[10px] text-black/40">
                  &quot;Active&quot; here means enabled — the coupon still won&apos;t apply outside its valid dates or after its usage limit is reached.
                </p>

                <div className="flex justify-end gap-3 border-t border-ink/10 pt-4">
                  <AdminBtn variant="ghost" onClick={() => setShowForm(false)}>Cancel</AdminBtn>
                  <AdminBtn onClick={handleSave}>{editingId ? 'Save Changes' : 'Create Coupon'}</AdminBtn>
                </div>
              </div>
            </div>
          </div>
        )}

        <ConfirmModal />
      </div>
    </>
  );
}

DiscountsPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
