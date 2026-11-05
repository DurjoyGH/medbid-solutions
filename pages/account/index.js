import Head from 'next/head';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Pencil, Check, X, Loader2, LogOut } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import axios from 'axios';
import { toast } from 'sonner';
import Image from 'next/image';
import AccountLayout from '@/components/account/AccountLayout';
import AuthInput from '@/components/auth/AuthInput';
import LoadingState, { DotsLoader } from '@/components/ui/LoadingState';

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

  if (isLoading) return <AccountLayout><LoadingState text="Loading…" className="py-10" /></AccountLayout>;

  return (
    <>
     <Head>
      <meta name="robots" content="noindex, nofollow" />
    </Head>
    <AccountLayout>
      <div className="space-y-8">
        <div className="flex flex-col items-start gap-3 border-b border-[#272930]/20 pb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
          <h1 className="font-['Archivo'] font-extrabold uppercase text-2xl text-black md:text-3xl">
            My Account
          </h1>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-black/60 transition hover:text-black"
          >
            <LogOut size={14} strokeWidth={2} />
            Log Out
          </button>
        </div>

        <section className="border border-[#272930]/25 p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#272930]">
              Account Details
            </h2>
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#272930]/60 transition hover:text-[#272930]"
              >
                <Pencil size={12} strokeWidth={1.75} />
                Edit
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#272930]/60 transition hover:text-[#272930]"
                >
                  <X size={12} strokeWidth={1.75} />
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex items-center gap-1.5 bg-[#272930] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#FFD400] hover:text-[#272930]"
                >
                  <Check size={12} strokeWidth={2} />
                  Save
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <div className="flex flex-col items-center gap-3">
              <div className="relative flex h-20 w-20 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-black text-2xl text-white font-bold">
                {profile?.image ? (
                  <Image src={profile.image} alt={profile.name} fill className="object-cover" sizes="80px" />
                ) : (
                  profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'
                )}
                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <DotsLoader size="sm" />
                  </div>
                )}
              </div>
              {isEditing && (
                <>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handlePhotoUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="text-[10px] uppercase tracking-[0.1em] text-black/60 underline transition hover:text-black disabled:opacity-50"
                  >
                    Change Photo
                  </button>
                </>
              )}
            </div>

            <div className="flex-1 space-y-5">
              {isEditing ? (
                <>
                  <AuthInput
                    label="Full Name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <AuthInput
                      label="Email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                    <AuthInput
                      label="Phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {[
                    { label: 'Full Name', value: profile?.name },
                    { label: 'Email', value: profile?.email },
                    { label: 'Phone', value: profile?.phone || 'Not provided' },
                    { label: 'Member Since', value: profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A' },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-black/50">{label}</p>
                      <p className="mt-1 text-sm text-black">{value}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-[11px] font-bold uppercase tracking-[0.25em] text-black">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'My Orders', href: '/account/orders', count: counts.orders },
              { label: 'Wishlist', href: '/account/wishlist', count: counts.wishlist },
              { label: 'Addresses', href: '/account/address', count: counts.addresses },
              { label: 'Settings', href: '/account/settings', count: null },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex flex-col items-center justify-center gap-2 border border-[#272930]/25 py-6 text-center transition hover:bg-[#272930] hover:text-[#FFD400]"
              >
                {item.count != null && (
                  <span className="font-mono text-2xl font-bold">{item.count}</span>
                )}
                <span className="text-[11px] font-bold uppercase tracking-[0.18em]">{item.label}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AccountLayout>
    </>
  );
}