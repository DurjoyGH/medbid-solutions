import Head from 'next/head';
import { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus, Check, Star, MapPin } from 'lucide-react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import AccountLayout from '@/components/account/AccountLayout';
import AuthInput from '@/components/auth/AuthInput';
import CheckoutSelect from '@/components/checkout/CheckoutSelect';
import { BD_CITIES } from '@/constants/checkout';
import EmptyState from '@/components/ui/EmptyState';
import AccountPageHeader from '@/components/account/AccountPageHeader';
import { AccountSkeletonContent } from '@/components/account/AccountSkeletons';
import useConfirm from '@/hooks/useConfirm';

const EMPTY_ADDR = { label: '', recipientName: '', phone: '', addressLine1: '', city: '' };

export default function ManageAddressPage() {
  const { data: session, status } = useSession();
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDR);

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = '/auth/login';
      return;
    }
    if (session) {
      axios.get('/api/users/profile').then(res => {
        setAddresses(res.data.addresses || []);
        setIsLoading(false);
      }).catch(err => {
        toast.error('Failed to load addresses.');
        setIsLoading(false);
      });
    }
  }, [session, status]);

  const openNew = () => {
    setForm(EMPTY_ADDR);
    setEditing('new');
  };

  const openEdit = (addr) => {
    setForm({ ...addr });
    setEditing(addr._id);
  };

  const handleCancel = () => {
    setEditing(null);
    setForm(EMPTY_ADDR);
  };

  const handleSave = async () => {
    if (!form.recipientName || !form.phone || !form.addressLine1 || !form.city) {
      toast.error('Please fill all required fields.');
      return;
    }
    try {
      if (editing === 'new') {
        const res = await axios.post('/api/users/addresses', form);
        setAddresses(res.data);
        toast.success('Address added.');
      } else {
        const res = await axios.put(`/api/users/addresses/${editing}`, form);
        setAddresses(res.data);
        toast.success('Address updated.');
      }
      setEditing(null);
      setForm(EMPTY_ADDR);
    } catch (err) {
      toast.error('Failed to save address.');
    }
  };

  const { confirmDelete, ConfirmModal } = useConfirm();

  const handleDelete = (id) =>
    confirmDelete(async () => {
    try {
      const res = await axios.delete(`/api/users/addresses/${id}`);
      setAddresses(res.data);
      toast.success('Address removed.');
    } catch (err) {
      toast.error('Failed to remove address.');
    }
    }, 'Remove this address from your account? You can add it again later.', 'Remove Address', 'Remove');

  const setDefault = async (id) => {
    try {
      const res = await axios.put(`/api/users/addresses/${id}`, { isDefault: true });
      setAddresses(res.data);
      toast.success('Default address updated.');
    } catch (err) {
      toast.error('Failed to set default address.');
    }
  };

  if (isLoading) return <AccountLayout><AccountSkeletonContent variant="cards" label="Loading addresses…" /></AccountLayout>;


  return (
    <>
      <Head>
        <title>Manage Addresses | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <AccountLayout>
        <AccountPageHeader
          title="Manage Addresses"
          description="Saved addresses fill in automatically at checkout."
          action={
            editing === null ? (
              <button type="button" onClick={openNew} className="btn btn-primary btn-sm">
                <Plus size={15} aria-hidden="true" /> Add New
              </button>
            ) : null
          }
        />

        {editing !== null && (
          <form
            className="card mb-6 p-5 sm:p-7"
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
          >
            <h2 className="mb-6 font-display text-lg font-extrabold tracking-tight">{editing === 'new' ? 'New Address' : 'Edit Address'}</h2>
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <AuthInput label={<>Label <span className="font-normal text-ink/45">(Home, Office…)</span></>} value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="Home" autoComplete="off" />
                <AuthInput label={<>Full Name <span className="text-danger" aria-hidden="true">*</span></>} value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} placeholder="Your name" autoComplete="name" required />
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <AuthInput label={<>Phone <span className="text-danger" aria-hidden="true">*</span></>} type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" required />
                <CheckoutSelect label={<>City / District <span className="text-danger" aria-hidden="true">*</span></>} value={form.city} onChange={(val) => setForm({ ...form, city: val })} options={BD_CITIES.map((c) => ({ value: c, label: c }))} placeholder="Select city" />
              </div>
              <AuthInput label={<>Detailed Address <span className="text-danger" aria-hidden="true">*</span></>} value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} placeholder="House, Road, Area" autoComplete="street-address" required />
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button type="submit" className="btn btn-primary">
                  <Check size={15} aria-hidden="true" /> Save Address
                </button>
                <button type="button" onClick={handleCancel} className="btn btn-ghost">
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {addresses.length === 0 ? (
          editing === null ? (
            <EmptyState icon={MapPin} title="No saved addresses yet." description="Add an address to check out faster next time." action={{ label: 'Add New', onClick: openNew }} />
          ) : null
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((addr) => (
              <li key={addr._id} className={`card relative flex flex-col p-5 ${addr.isDefault ? '!border-ink ring-1 ring-ink' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-semibold text-ink/55">{addr.label || 'Address'}</p>
                  {addr.isDefault && (
                    <span className="badge bg-ink text-signal">
                      <Star size={10} aria-hidden="true" className="fill-signal" /> Default
                    </span>
                  )}
                </div>
                <p className="mt-2 font-semibold text-ink">{addr.recipientName}</p>
                <address className="mt-1 text-sm not-italic leading-relaxed text-ink/70">
                  {addr.addressLine1}
                  <br />
                  {addr.city}
                  <br />
                  <span className="tabular">{addr.phone}</span>
                </address>
                <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-ink/10 pt-3">
                  <button type="button" onClick={() => openEdit(addr)} className="btn btn-ghost btn-sm">
                    <Pencil size={14} aria-hidden="true" /> Edit
                  </button>
                  {!addr.isDefault && (
                    <>
                      <button type="button" onClick={() => setDefault(addr._id)} className="btn btn-ghost btn-sm">
                        <Star size={14} aria-hidden="true" /> Set Default
                      </button>
                      <button type="button" onClick={() => handleDelete(addr._id)} className="btn btn-ghost btn-sm ml-auto !text-danger hover:!bg-danger/10">
                        <Trash2 size={14} aria-hidden="true" /> Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <ConfirmModal />
      </AccountLayout>
    </>
  );
}
