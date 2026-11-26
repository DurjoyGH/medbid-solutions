import Head from 'next/head';
import { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus, Check, Star, MapPin } from 'lucide-react';
import { useSession } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import AccountLayout from '@/components/account/AccountLayout';
import AuthInput from '@/components/auth/AuthInput';
import CheckoutSelect from '@/components/checkout/CheckoutSelect';
import { BD_PHONE_PATTERN } from '@/constants/checkout';
import useBdLocation, { toGeoOptions } from '@/hooks/useBdLocation';
import { formatAddress } from '@/utils/variant';
import EmptyState from '@/components/ui/EmptyState';
import AccountPageHeader from '@/components/account/AccountPageHeader';
import Button from '@/components/ui/Button';
import { AccountSkeletonContent } from '@/components/account/AccountSkeletons';
import useConfirm from '@/hooks/useConfirm';

const EMPTY_ADDR = { label: '', recipientName: '', phone: '', whatsapp: '', altPhone: '', addressLine1: '' };
const required = <span className="text-danger" aria-hidden="true">*</span>;
const optional = <span className="font-normal text-ink/45">(optional)</span>;

export default function ManageAddressPage() {
  const { data: session, status } = useSession();
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDR);
  const [isSaving, setIsSaving] = useState(false);
  const {
    location, cities, loadingCities, citiesError, reloadCities, zones, loadingZones, areas, loadingAreas,
    selectCity, selectZone, selectArea, restore,
  } = useBdLocation();
  const field = (key) => ({ value: form[key] || '', onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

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
    restore(null);
    setEditing('new');
  };

  const openEdit = (addr) => {
    setForm({ ...addr });
    restore(addr);
    setEditing(addr._id);
  };

  const handleCancel = () => {
    setEditing(null);
    setForm(EMPTY_ADDR);
  };

  const handleSave = async () => {
    if (!form.recipientName?.trim() || !form.phone?.trim() || !form.addressLine1?.trim() || !location.cityId || !location.zoneId) {
      toast.error('Please fill all required fields.');
      return;
    }
    if (!BD_PHONE_PATTERN.test(form.phone.trim().replace(/[-\s]/g, ''))) {
      toast.error('Enter a valid Bangladeshi phone number.');
      return;
    }
    const payload = {
      ...form,
      city: location.cityName, cityId: location.cityId && String(location.cityId),
      zone: location.zoneName, zoneId: location.zoneId && String(location.zoneId),
      area: location.areaName, areaId: location.areaId && String(location.areaId),
    };
    setIsSaving(true);
    try {
      if (editing === 'new') {
        // The first address becomes the default, which checkout prefills.
        const res = await axios.post('/api/users/addresses', { ...payload, isDefault: addresses.length === 0 });
        setAddresses(res.data);
        toast.success('Address added.');
      } else {
        const res = await axios.put(`/api/users/addresses/${editing}`, payload);
        setAddresses(res.data);
        toast.success('Address updated.');
      }
      setEditing(null);
      setForm(EMPTY_ADDR);
    } catch (err) {
      toast.error('Failed to save address.');
    } finally {
      setIsSaving(false);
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
              <AuthInput label={<>Label <span className="font-normal text-ink/45">(Home, Office…)</span></>} {...field('label')} placeholder="Home" autoComplete="off" />
              <AuthInput label={<>Full Name {required}</>} {...field('recipientName')} placeholder="Enter your full name" autoComplete="name" required />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <AuthInput label={<>Phone Number {required}</>} type="tel" inputMode="tel" autoComplete="tel" {...field('phone')} placeholder="01XXXXXXXXX" required />
                <AuthInput label={<>WhatsApp Number {optional}</>} type="tel" inputMode="tel" {...field('whatsapp')} placeholder="01XXXXXXXXX" />
              </div>
              <AuthInput label={<>Detailed Address {required}</>} {...field('addressLine1')} placeholder="House, Road, Area" autoComplete="street-address" required />
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <CheckoutSelect label={<>City / District {required}</>} value={location.cityId || ''} onChange={selectCity} options={toGeoOptions(cities)} placeholder={loadingCities ? 'Loading districts…' : 'Select City / District'} disabled={loadingCities || !!citiesError} />
                  {citiesError ? (
                    <p className="field-error" role="alert">
                      {citiesError}{' '}
                      <button type="button" onClick={reloadCities} className="font-bold underline">Retry</button>
                    </p>
                  ) : null}
                </div>
                <AuthInput label={<>Alt. Phone {optional}</>} type="tel" inputMode="tel" {...field('altPhone')} placeholder="01XXXXXXXXX" />
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <CheckoutSelect label={<>Zone {required}</>} value={location.zoneId || ''} onChange={selectZone} options={toGeoOptions(zones)} placeholder={loadingZones ? 'Loading zones…' : location.cityId ? 'Select Zone' : 'Select a district first'} disabled={!location.cityId || loadingZones} />
                {(loadingAreas || areas.length > 0) && (
                  <CheckoutSelect label="Unions (Area)" value={location.areaId || ''} onChange={selectArea} options={toGeoOptions(areas)} placeholder={loadingAreas ? 'Loading unions…' : 'Select Union (Area)'} disabled={loadingAreas} />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Button type="submit" loading={isSaving}>
                  {isSaving ? null : <Check size={15} aria-hidden="true" />}
                  {isSaving ? 'Saving…' : 'Save Address'}
                </Button>
                <button type="button" onClick={handleCancel} disabled={isSaving} className="btn btn-ghost">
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
                  {formatAddress({ ...addr, address: addr.addressLine1 })}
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
