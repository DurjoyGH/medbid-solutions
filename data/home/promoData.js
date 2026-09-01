// data/home/promoData.js
// Generic "deals" split-banner content, replacing the old fashion promo panels.

export const dealsPromo = {
  heading: "Today's Top Deals",
  ctaLabel: 'Shop All Deals',
  ctaLink: '/shop?deals=true&sort=deals',
  panels: [
    {
      id: 'deal-panel-1',
      image: 'https://picsum.photos/seed/novamart-deal-1/900/1100',
      alt: 'Featured deal collection one',
    },
    {
      id: 'deal-panel-2',
      image: 'https://picsum.photos/seed/novamart-deal-2/900/1100',
      alt: 'Featured deal collection two',
    },
  ],
};
