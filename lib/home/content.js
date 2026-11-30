// lib/home/content.js — the stored words and pictures of the home page.
import mongoose from 'mongoose';
import dbConnect from '@/lib/mongodb';
import ContentPage from '@/models/ContentPage';
import { HOME_PAGE } from '@/lib/content/schema';
import { validateContent } from '@/lib/content/validate';
import { DEFAULT_HOME } from '@/data/content/home';

const OLD_ICONS = { Truck: 'truck', CreditCard: 'card', RotateCcw: 'return', ShieldCheck: 'shield' };

// Before the first save, the text is still in the record the previous editor wrote
// (collection "homepages"). It is read as it is, so nothing changes on the page.
function fromPrevious(old) {
  const base = DEFAULT_HOME;
  const hero = old.hero || {};
  const deals = old.dealsPromo || {};
  return {
    ...base,
    announcement: { text: old.announcement?.text || '' },
    hero: {
      ...base.hero,
      headline: hero.headline || base.hero.headline,
      subcopy: hero.subcopy || base.hero.subcopy,
      // This one value was never shown on the page.
      eyebrow: hero.eyebrow === 'MedBid Solutions Marketplace' ? '' : hero.eyebrow || '',
      searchPlaceholder: hero.searchPlaceholder || base.hero.searchPlaceholder,
      quickLinks: (old.heroQuickLinks || []).map(({ label, href }) => ({ label, href })),
    },
    trustBadges: old.trustBadges?.length
      ? { show: true, items: old.trustBadges.map((b) => ({ icon: OLD_ICONS[b.icon] || 'shield', title: b.title, description: b.description })) }
      : base.trustBadges,
    deals: deals.panels?.length
      ? {
          show: true,
          heading: deals.heading || base.deals.heading,
          buttonLabel: deals.ctaLabel || base.deals.buttonLabel,
          buttonLink: deals.ctaLink || base.deals.buttonLink,
          panels: deals.panels.slice(0, 2).map(({ image, alt }) => ({ image, alt: alt || 'Deal picture' })),
        }
      : base.deals,
  };
}

/** { saved, content }: `saved` is null until the home page is saved once. */
export async function readHomeContent() {
  await dbConnect();
  const saved = await ContentPage.findOne({ key: HOME_PAGE.key }).lean();
  if (saved) return { saved, content: saved.content };
  const old = await mongoose.connection.db.collection('homepages').findOne({});
  return { saved: null, content: validateContent(HOME_PAGE, old ? fromPrevious(old) : DEFAULT_HOME).value };
}
