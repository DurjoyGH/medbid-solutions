// pages/admin/homepage.js
import { useState } from 'react';
import Head from 'next/head';
import { toast } from 'sonner';
import {
  AdminPageHeader,
  AdminCard,
  AdminBtn,
  AdminField,
  AdminInput,
  AdminTextarea,
  SectionTitle,
} from '@/components/admin/AdminShared';
import AdminLayout from '@/components/admin/AdminLayout';
import RequireAdmin from '@/components/admin/RequireAdmin';
import { Save, Upload, Trash2, Plus, ArrowRight, Truck, CreditCard, RotateCcw, ShieldCheck } from 'lucide-react';

import { heroContent as seedHeroContent, heroQuickLinks as seedQuickLinks, heroStats as seedHeroStats } from '@/data/home/heroData';
import { categories as seedCategories } from '@/data/home/collectionData';
import { dealsPromo as seedPromo } from '@/data/home/promoData';
import { trustBadges as seedTrustBadges } from '@/data/home/trustBadgesData';
import { brands as seedBrands } from '@/data/home/brandsData';
import { products } from '@/data/products/productsData';
import { blogPosts } from '@/data/blog/blogData';

const TABS = ['announcement', 'hero', 'categories', 'deals-promo', 'trust-badges', 'auto-generated'];
const ICON_OPTIONS = [
  { id: 'Truck', label: 'Delivery Truck', icon: Truck },
  { id: 'CreditCard', label: 'Payment Card', icon: CreditCard },
  { id: 'RotateCcw', label: 'Return Arrow', icon: RotateCcw },
  { id: 'ShieldCheck', label: 'Shield / Security', icon: ShieldCheck },
];

// NOTE (MVP Step 1 — Frontend): Seeded from the exact data files that
// currently power the live homepage (data/home/*.js). All edits here are
// local-state only — nothing persists across a refresh. Real persistence
// (a Homepage CMS document, matching what pages/index.js will eventually
// fetch server-side instead of importing these files directly) is Step 2/3.
export default function HomepageAdminPage() {
  const [activeTab, setActiveTab] = useState('announcement');

  const [announcement, setAnnouncement] = useState({ text: 'Free delivery inside Dhaka on orders over ৳2,000' });
  const [hero, setHero] = useState(seedHeroContent);
  const [quickLinks, setQuickLinks] = useState(seedQuickLinks);
  const [heroStats, setHeroStats] = useState(seedHeroStats);
  const [categories, setCategories] = useState(seedCategories.map((c) => ({ ...c, visible: true })));
  const [promo, setPromo] = useState(seedPromo);
  const [trustBadges, setTrustBadges] = useState(seedTrustBadges);

  const handleFileUpload = async (e, callback) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('images', file);
    const toastId = toast.loading('Uploading image...');
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      callback(data.urls[0]);
      toast.success('Image uploaded.', { id: toastId });
    } catch (err) {
      toast.error(err.message, { id: toastId });
    }
  };

  const handleSave = (section) => {
    toast.success(`${section} saved (local only — not yet persisted).`);
  };

  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const latestPosts = blogPosts.slice(0, 4);

  return (
    <>
      <Head><meta name="robots" content="noindex, nofollow" /></Head>

      <div className="mx-auto max-w-5xl space-y-6">
        <AdminPageHeader title="Homepage & Banners" subtitle="Manage editable homepage sections" />

        <div className="flex gap-0 overflow-x-auto border-b-2 border-black">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`whitespace-nowrap px-5 py-3 text-[11px] font-bold uppercase tracking-[0.18em] transition ${
                activeTab === t ? 'border-b-2 border-black bg-black text-white' : 'text-black/50 hover:bg-black/5 hover:text-black'
              }`}
              style={activeTab === t ? { marginBottom: '-2px' } : {}}
            >
              {t.replace(/-/g, ' ')}
            </button>
          ))}
        </div>

        {/* ---------------- Announcement ---------------- */}
        {activeTab === 'announcement' && (
          <AdminCard className="space-y-6">
            <SectionTitle>Announcement Bar</SectionTitle>
            <AdminField label="Announcement Text">
              <AdminInput
                value={announcement.text}
                onChange={(e) => setAnnouncement({ text: e.target.value })}
                placeholder="e.g. Free delivery inside Dhaka on orders over ৳2,000"
              />
            </AdminField>
            <div className="flex justify-end border-t-2 border-black/10 pt-4">
              <AdminBtn onClick={() => handleSave('Announcement')}><Save size={13} strokeWidth={1.75} /> Save Announcement</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* ---------------- Hero ---------------- */}
        {activeTab === 'hero' && (
          <div className="space-y-6">
            <AdminCard className="space-y-5">
              <SectionTitle>Hero Content</SectionTitle>
              <AdminField label="Eyebrow Label">
                <AdminInput value={hero.eyebrow} onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })} />
              </AdminField>
              <AdminField label="Headline">
                <AdminInput value={hero.headline} onChange={(e) => setHero({ ...hero, headline: e.target.value })} />
              </AdminField>
              <AdminField label="Subcopy">
                <AdminTextarea value={hero.subcopy} onChange={(e) => setHero({ ...hero, subcopy: e.target.value })} rows={2} />
              </AdminField>
              <AdminField label="Search Placeholder">
                <AdminInput value={hero.searchPlaceholder} onChange={(e) => setHero({ ...hero, searchPlaceholder: e.target.value })} />
              </AdminField>
            </AdminCard>

            <AdminCard className="space-y-4">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle>Quick Category Links</SectionTitle>
                <div className="mb-4">
                  <AdminBtn variant="ghost" onClick={() => setQuickLinks([...quickLinks, { label: 'New Link', href: '/shop' }])}>
                    <Plus size={12} strokeWidth={2} /> Add Link
                  </AdminBtn>
                </div>
              </div>
              {quickLinks.map((link, i) => (
                <div key={i} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_32px]">
                  <AdminInput value={link.label} onChange={(e) => setQuickLinks(quickLinks.map((l, idx) => (idx === i ? { ...l, label: e.target.value } : l)))} placeholder="Label" />
                  <AdminInput value={link.href} onChange={(e) => setQuickLinks(quickLinks.map((l, idx) => (idx === i ? { ...l, href: e.target.value } : l)))} placeholder="/shop?category=..." />
                  <button onClick={() => setQuickLinks(quickLinks.filter((_, idx) => idx !== i))} className="flex items-center justify-center text-black/40 hover:text-[#B3261E]">
                    <Trash2 size={14} strokeWidth={1.75} />
                  </button>
                </div>
              ))}
            </AdminCard>

            <AdminCard className="space-y-4">
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle>Trust Stats (right-hand stat grid)</SectionTitle>
                <div className="mb-4">
                  <AdminBtn variant="ghost" onClick={() => setHeroStats([...heroStats, { label: 'New Stat', value: '0' }])}>
                    <Plus size={12} strokeWidth={2} /> Add Stat
                  </AdminBtn>
                </div>
              </div>
              {heroStats.map((stat, i) => (
                <div key={i} className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_32px]">
                  <AdminInput value={stat.value} onChange={(e) => setHeroStats(heroStats.map((s, idx) => (idx === i ? { ...s, value: e.target.value } : s)))} placeholder="Value, e.g. 3,000+" />
                  <AdminInput value={stat.label} onChange={(e) => setHeroStats(heroStats.map((s, idx) => (idx === i ? { ...s, label: e.target.value } : s)))} placeholder="Label, e.g. Products Listed" />
                  <button onClick={() => setHeroStats(heroStats.filter((_, idx) => idx !== i))} className="flex items-center justify-center text-black/40 hover:text-[#B3261E]">
                    <Trash2 size={14} strokeWidth={1.75} />
                  </button>
                </div>
              ))}
              <p className="text-[10px] text-black/40">Recommended: exactly 4 stats, to match the 2×2 grid layout on the homepage.</p>
            </AdminCard>

            <div className="flex justify-end">
              <AdminBtn onClick={() => handleSave('Hero')}><Save size={13} strokeWidth={1.75} /> Save Hero Section</AdminBtn>
            </div>
          </div>
        )}

        {/* ---------------- Categories ---------------- */}
        {activeTab === 'categories' && (
          <AdminCard className="space-y-6">
            <SectionTitle>Shop by Category</SectionTitle>
            <p className="text-[11px] text-black/50">
              Category names and URLs come from the real taxonomy managed on the{' '}
              <a href="/admin/categories" className="font-bold text-black underline">Categories page</a> — here you control which
              ones appear on the homepage, their order, and the featured image for each.
            </p>

            <div className="space-y-4">
              {categories.map((cat, idx) => (
                <div key={cat.id} className="flex gap-4 border-2 border-black/12 bg-white p-4 sm:gap-5">
                  <div className="group relative aspect-[3/4] w-28 shrink-0 overflow-hidden border-2 border-black bg-[#F5F5F5]">
                    {cat.image && <img src={cat.image} alt={cat.title} className="h-full w-full object-cover" />}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                      <label className="cursor-pointer bg-white p-2 text-black shadow-sm">
                        <Upload size={14} strokeWidth={1.75} />
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => setCategories(categories.map((c, i) => (i === idx ? { ...c, image: url } : c))))} />
                      </label>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3 min-w-0">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Category</p>
                      <p className="font-bold text-black truncate">{cat.title}</p>
                      <p className="font-mono text-[11px] text-black/40 truncate">{cat.href}</p>
                    </div>
                    <label className="flex w-fit cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={cat.visible}
                        onChange={() => setCategories(categories.map((c, i) => (i === idx ? { ...c, visible: !c.visible } : c)))}
                        className="accent-black"
                      />
                      <span className="text-[11px] uppercase tracking-[0.1em] text-black">Show on homepage</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end border-t-2 border-black/10 pt-4">
              <AdminBtn onClick={() => handleSave('Categories')}><Save size={13} strokeWidth={1.75} /> Save Categories</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* ---------------- Deals Promo ---------------- */}
        {activeTab === 'deals-promo' && (
          <AdminCard className="space-y-6">
            <SectionTitle>Deals Promo Banner</SectionTitle>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <AdminField label="Heading"><AdminInput value={promo.heading} onChange={(e) => setPromo({ ...promo, heading: e.target.value })} /></AdminField>
              <AdminField label="CTA Label"><AdminInput value={promo.ctaLabel} onChange={(e) => setPromo({ ...promo, ctaLabel: e.target.value })} /></AdminField>
              <AdminField label="CTA Link"><AdminInput value={promo.ctaLink} onChange={(e) => setPromo({ ...promo, ctaLink: e.target.value })} /></AdminField>
            </div>

            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.15em] text-black">Panel Images</p>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {promo.panels.map((panel, idx) => (
                  <div key={panel.id} className="border-2 border-black/12 bg-white p-4">
                    <div className="group relative mb-3 aspect-[3/4] overflow-hidden border-2 border-black bg-[#F5F5F5]">
                      {panel.image && <img src={panel.image} alt={panel.alt} className="h-full w-full object-cover" />}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                        <label className="cursor-pointer bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-black shadow-sm">
                          Change Image
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, (url) => setPromo({ ...promo, panels: promo.panels.map((p, i) => (i === idx ? { ...p, image: url } : p)) }))} />
                        </label>
                      </div>
                    </div>
                    <AdminField label={`Panel ${idx + 1} Alt Text`}>
                      <AdminInput value={panel.alt} onChange={(e) => setPromo({ ...promo, panels: promo.panels.map((p, i) => (i === idx ? { ...p, alt: e.target.value } : p)) })} />
                    </AdminField>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end border-t-2 border-black/10 pt-4">
              <AdminBtn onClick={() => handleSave('Deals Promo')}><Save size={13} strokeWidth={1.75} /> Save Deals Promo</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* ---------------- Trust Badges ---------------- */}
        {activeTab === 'trust-badges' && (
          <AdminCard className="space-y-6">
            <SectionTitle>Trust Badges Strip</SectionTitle>
            <div className="space-y-4">
              {trustBadges.map((badge, idx) => {
                const IconComp = ICON_OPTIONS.find((o) => o.id === badge.icon)?.icon || ShieldCheck;
                return (
                  <div key={badge.id} className="flex gap-3 border-2 border-black/12 bg-white p-4 sm:gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-black">
                      <IconComp size={20} strokeWidth={1.75} />
                    </div>
                    <div className="flex-1 space-y-3 min-w-0">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[140px_1fr]">
                        <select
                          value={badge.icon}
                          onChange={(e) => setTrustBadges(trustBadges.map((b, i) => (i === idx ? { ...b, icon: e.target.value } : b)))}
                          className="border-2 border-black bg-white px-2 py-2 text-[12px] focus:outline-none"
                        >
                          {ICON_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                        </select>
                        <AdminInput value={badge.title} onChange={(e) => setTrustBadges(trustBadges.map((b, i) => (i === idx ? { ...b, title: e.target.value } : b)))} placeholder="Title" />
                      </div>
                      <AdminTextarea rows={2} value={badge.description} onChange={(e) => setTrustBadges(trustBadges.map((b, i) => (i === idx ? { ...b, description: e.target.value } : b)))} placeholder="Description" />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-[10px] text-black/40">Fixed at 4 badges to match the homepage's 4-column grid layout.</p>

            <div className="flex justify-end border-t-2 border-black/10 pt-4">
              <AdminBtn onClick={() => handleSave('Trust Badges')}><Save size={13} strokeWidth={1.75} /> Save Trust Badges</AdminBtn>
            </div>
          </AdminCard>
        )}

        {/* ---------------- Auto-Generated Sections (read-only) ---------------- */}
        {activeTab === 'auto-generated' && (
          <div className="space-y-6">
            <div className="border-2 border-dashed border-black/20 bg-white p-4 text-[11px] leading-relaxed text-black/60">
              These four homepage sections aren&apos;t independently-curated content — they&apos;re computed live from your
              catalog, so there&apos;s nothing to edit here directly. This is a preview of what&apos;s currently showing.
            </div>

            <AdminCard>
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle>Best Sellers <span className="block font-normal text-black/40 sm:inline sm:ml-2">(from Product &quot;Best Seller&quot; flag)</span></SectionTitle>
                <div className="mb-4">
                  <a href="/admin/products" className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-black hover:text-[#B58900]">
                    Manage in Products <ArrowRight size={12} strokeWidth={2} />
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {bestSellers.map((p) => (
                  <div key={p.id} className="border-2 border-black/12 p-2">
                    <div className="aspect-[3/4] overflow-hidden bg-[#F5F5F5]"><img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" /></div>
                    <p className="mt-2 truncate text-[11px] font-bold text-black">{p.name}</p>
                  </div>
                ))}
              </div>
            </AdminCard>

            <AdminCard>
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle>New Arrivals <span className="block font-normal text-black/40 sm:inline sm:ml-2">(from Product &quot;New Arrival&quot; flag)</span></SectionTitle>
                <div className="mb-4">
                  <a href="/admin/products" className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-black hover:text-[#B58900]">
                    Manage in Products <ArrowRight size={12} strokeWidth={2} />
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {newArrivals.map((p) => (
                  <div key={p.id} className="border-2 border-black/12 p-2">
                    <div className="aspect-[3/4] overflow-hidden bg-[#F5F5F5]"><img src={p.images[0]} alt={p.name} className="h-full w-full object-cover" /></div>
                    <p className="mt-2 truncate text-[11px] font-bold text-black">{p.name}</p>
                  </div>
                ))}
              </div>
            </AdminCard>

            <AdminCard>
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle>Shop by Brand Strip</SectionTitle>
                <div className="mb-4">
                  <a href="/admin/brands" className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-black hover:text-[#B58900]">
                    Manage in Brands <ArrowRight size={12} strokeWidth={2} />
                  </a>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {seedBrands.map((b) => (
                  <span key={b.id} className="border-2 border-black/15 px-3 py-1.5 text-[11px] font-bold text-black/70">{b.name}</span>
                ))}
              </div>
            </AdminCard>

            <AdminCard>
              <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
                <SectionTitle>Guides & Specs (Blog Teaser)</SectionTitle>
                <div className="mb-4">
                  <a href="/admin/read-into" className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.1em] text-black hover:text-[#B58900]">
                    Manage in Blog <ArrowRight size={12} strokeWidth={2} />
                  </a>
                </div>
              </div>
              <div className="space-y-2">
                {latestPosts.map((post) => (
                  <div key={post.id} className="flex items-center justify-between border-b border-black/10 py-2 text-[12px]">
                    <span className="font-bold text-black">{post.title}</span>
                    <span className="text-black/40">{post.category}</span>
                  </div>
                ))}
              </div>
            </AdminCard>
          </div>
        )}
      </div>
    </>
  );
}

HomepageAdminPage.getLayout = function getLayout(page) {
  return (
    <RequireAdmin>
      <AdminLayout>{page}</AdminLayout>
    </RequireAdmin>
  );
};
