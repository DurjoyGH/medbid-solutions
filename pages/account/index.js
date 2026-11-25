import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Pencil, Check, X, LogOut, Package, Heart, MapPin, Settings, Camera, ArrowRight } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import Image from 'next/image';
import AccountLayout from '@/components/account/AccountLayout';
import AuthInput from '@/components/auth/AuthInput';
import Spinner from '@/components/ui/Spinner';
import AccountPageHeader from '@/components/account/AccountPageHeader';
import { AccountSkeletonContent } from '@/components/account/AccountSkeletons';
import { formatDate } from '@/utils/format';

export default function AccountDashboard() {
  const { data: session, status, update } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  const [counts, setCounts] = useState({ orders: 0, wishlist: 0, addresses: 0 });

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/auth/login' });
  };

  useEffect(() => {
    if (status === 'unauthenticated') {
      window.location.href = '/auth/login';
      return;
    }
    if (session) {
      Promise.all([
        axios.get('/api/users/profile'),
        axios.get('/api/orders'),
        axios.get('/api/wishlist')
      ]).then(([profileRes, ordersRes, wishlistRes]) => {
        setProfile(profileRes.data);
        setForm({
          name: profileRes.data.name || '',
          email: profileRes.data.email || '',
          phone: profileRes.data.phone || '',
        });
        setCounts({
          orders: ordersRes.data?.length || 0,
          wishlist: wishlistRes.data?.items?.length || 0,
          addresses: profileRes.data?.addresses?.length || 0,
        });
        setIsLoading(false);
      }).catch(err => {
        toast.error('Failed to load dashboard data.');
        setIsLoading(false);
      });
    }
  }, [session, status]);

  const handleSave = async () => {
    try {
      const res = await axios.put('/api/users/profile', form);
      setProfile(res.data);
      await update({ name: form.name });
      setIsEditing(false);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile.');
    }
  };

  const handleCancel = () => {
    setForm({
      name: profile?.name || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
    });
    setIsEditing(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file.');
      return;
    }

    const formData = new FormData();
    formData.append('images', file);
    formData.append('folder', 'avatars');

    setIsUploading(true);
    try {
      const res = await axios.post('/api/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const imageUrl = res.data.urls[0];

      await axios.put('/api/users/profile', { image: imageUrl });

      setProfile((prev) => ({ ...prev, image: imageUrl }));
      await update({ image: imageUrl });
      toast.success('Profile photo updated.');
    } catch (err) {
      toast.error('Failed to upload photo.');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) return <AccountLayout><AccountSkeletonContent variant="dashboard" /></AccountLayout>;

  const quickActions = [
    { label: 'My Orders', href: '/account/orders', count: counts.orders, icon: Package },
    { label: 'Wishlist', href: '/account/wishlist', count: counts.wishlist, icon: Heart },
    { label: 'Addresses', href: '/account/address', count: counts.addresses, icon: MapPin },
    { label: 'Settings', href: '/account/settings', count: null, icon: Settings },
  ];

  const details = [
    { label: 'Full Name', value: profile?.name },
    { label: 'Email', value: profile?.email },
    { label: 'Phone', value: profile?.phone || 'Not provided' },
    { label: 'Member Since', value: profile?.createdAt ? formatDate(profile.createdAt) : 'N/A' },
  ];

  return (
    <>
      <Head>
        <title>My Account | MedBid Solutions</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <AccountLayout>
        <AccountPageHeader
          title="My Account"
          description={profile?.name ? `Welcome back, ${profile.name.split(' ')[0]}.` : undefined}
          action={
            <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
              <LogOut size={15} aria-hidden="true" /> Log Out
            </button>
          }
        />

        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {quickActions.map(({ label, href, count, icon: Icon }) => (
            <li key={label}>
              <Link href={href} className="group card flex h-full flex-col justify-between gap-5 p-4 transition-colors hover:border-ink/40 sm:p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-mist text-ink transition-colors group-hover:bg-signal">
                  <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span>
                  {count != null ? <span className="tabular block font-display text-3xl font-extrabold leading-none">{count}</span> : null}
                  <span className="mt-1.5 flex items-center gap-1 text-sm font-medium text-ink/70">
                    {label} <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <section aria-labelledby="details-heading" className="card mt-6 p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 id="details-heading" className="font-display text-xl font-extrabold tracking-tight">
              Account Details
            </h2>
            {!isEditing ? (
              <button type="button" onClick={() => setIsEditing(true)} className="btn btn-outline btn-sm">
                <Pencil size={14} aria-hidden="true" /> Edit
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button type="button" onClick={handleCancel} className="btn btn-ghost btn-sm">
                  <X size={14} aria-hidden="true" /> Cancel
                </button>
                <button type="button" onClick={handleSave} className="btn btn-primary btn-sm">
                  <Check size={14} aria-hidden="true" /> Save
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-7 sm:flex-row sm:items-start">
            <div className="flex flex-col items-center gap-3">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink font-display text-3xl font-extrabold text-signal">
                {profile?.image ? <Image src={profile.image} alt={profile.name || ''} fill className="object-cover" sizes="96px" /> : profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-ink/60 text-white">
                    <Spinner size={22} />
                  </div>
                )}
              </div>
              {isEditing && (
                <>
                  <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" aria-label="Upload profile photo" />
                  <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="btn btn-ghost btn-sm">
                    <Camera size={14} aria-hidden="true" /> Change Photo
                  </button>
                </>
              )}
            </div>

            <div className="min-w-0 flex-1">
              {isEditing ? (
                <div className="space-y-5">
                  <AuthInput label="Full Name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <AuthInput label="Email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    <AuthInput label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>
              ) : (
                <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
                  {details.map(({ label, value }) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-[13px] text-ink/55">{label}</dt>
                      <dd className="mt-1 break-words text-[15px] font-medium text-ink">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </section>
      </AccountLayout>
    </>
  );
}
