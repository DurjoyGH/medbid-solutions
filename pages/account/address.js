import Head from 'next/head';
import { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus, Check, X, Star } from 'lucide-react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import AccountLayout from '@/components/account/AccountLayout';
import AuthInput from '@/components/auth/AuthInput';
import CheckoutSelect from '@/components/checkout/CheckoutSelect';
import { BD_CITIES } from '@/constants/checkout';
import LoadingState from '@/components/ui/LoadingState';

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

  const handleDelete = async (id) => {
    try {
      const res = await axios.delete(`/api/users/addresses/${id}`);
      setAddresses(res.data);
      toast.success('Address removed.');
    } catch (err) {
      toast.error('Failed to remove address.');
    }
  };

  const setDefault = async (id) => {
    try {
      const res = await axios.put(`/api/users/addresses/${id}`, { isDefault: true });
      setAddresses(res.data);
      toast.success('Default address updated.');
    } catch (err) {
      toast.error('Failed to set default address.');
    }
  };

  if (isLoading) return <AccountLayout><LoadingState text="Loading…" className="py-10" /></AccountLayout>;


  return (
    <>
    <Head>
      <meta name="robots" content="noindex, nofollow" />
    </Head>
    <AccountLayout>
      <div className="space-y-6">
        <div className="flex flex-col items-start gap-4 border-b border-[#272930]/20 pb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <h1 className="font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">
            Manage Addresses
          </h1>
          {editing === null && (
            <button
              type="button"
              onClick={openNew}
              className="flex items-center gap-1.5 bg-[#272930] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#FFD400] hover:text-[#272930]"
            >
              <Plus size={12} strokeWidth={2} />
              Add New
            </button>
          )}
        </div>

        {editing !== null && (
          <div className="border border-[#272930]/25 p-6 md:p-8">
            <h2 className="mb-6 text-[11px] font-bold uppercase tracking-[0.25em] text-[#272930]">
              {editing === 'new' ? 'New Address' : 'Edit Address'}
            </h2>
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <AuthInput
                  label={<>Label <span className="text-black/40">(Home, Office…)</span></>}
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="Home"
                />
                <AuthInput
                  label={<>Full Name <span className="text-[#B3261E]">*</span></>}
                  value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                  placeholder="Your name"
                />
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <AuthInput
                  label={<>Phone <span className="text-[#B3261E]">*</span></>}
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="01XXXXXXXXX"
                />
                <CheckoutSelect
                  label={<>City / District <span className="text-[#B3261E]">*</span></>}
                  value={form.city}
                  onChange={(val) => setForm({ ...form, city: val })}
                  options={BD_CITIES.map(c => ({ value: c, label: c }))}
                  placeholder="Select city"
                />
              </div>
              <AuthInput
                label={<>Detailed Address <span className="text-[#B3261E]">*</span></>}
                value={form.addressLine1}
                onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
                placeholder="House, Road, Area"
              />
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex items-center gap-1.5 bg-[#272930] px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#FFD400] hover:text-[#272930]"
                >
                  <Check size={12} strokeWidth={2} />
                  Save Address
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="text-[11px] font-bold uppercase tracking-[0.18em] text-black/60 transition hover:text-black"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {addresses.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[#272930]/20">
            <p className="text-sm text-black/60">No saved addresses yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className={`relative border p-5 ${addr.isDefault ? 'border-[#272930]' : 'border-[#272930]/20'}`}
              >
                {addr.isDefault && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 bg-[#272930] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#FFD400]">
                    <Star size={8} fill="#FFD400" strokeWidth={0} />
                    Default
                  </span>
                )}
                {addr.label && (
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-black/50">{addr.label}</p>
                )}
                <p className="text-sm text-black font-bold">{addr.recipientName}</p>
                <p className="mt-1 text-sm text-black/70">{addr.addressLine1}</p>
                <p className="text-sm text-black/70">{addr.city}</p>
                <p className="text-sm text-black/70">{addr.phone}</p>

                <div className="mt-4 flex items-center gap-4 border-t border-[#272930]/15 pt-4">
                  <button
                    type="button"
                    onClick={() => openEdit(addr)}
                    className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-black/60 transition hover:text-black"
                  >
                    <Pencil size={11} strokeWidth={1.75} /> Edit
                  </button>
                  {!addr.isDefault && (
                    <>
                      <button
                        type="button"
                        onClick={() => setDefault(addr._id)}
                        className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-black/60 transition hover:text-black"
                      >
                        <Star size={11} strokeWidth={1.75} /> Set Default
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(addr._id)}
                        className="ml-auto flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#B3261E]/80 transition hover:text-[#B3261E]"
                      >
                        <Trash2 size={11} strokeWidth={1.75} /> Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountLayout>
    </>
  );
}