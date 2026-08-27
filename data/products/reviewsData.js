// data/products/reviewsData.js
// Generic mock review pool reused across every product (Step 1 — Frontend,
// mock data). Real per-product reviews come from the Review model in
// Step 2/3, matching FR-016 (verified-purchase review submission).

const reviewPool = [
  {
    id: 'r01',
    name: 'Tahmid R.',
    initials: 'TR',
    country: 'Dhaka, Bangladesh',
    verified: true,
    rating: 5,
    date: 'June 2, 2025',
    title: 'Exactly as described',
    text: 'Quality matched the photos and description exactly. Delivery was quick and the packaging was solid.',
  },
  {
    id: 'r02',
    name: 'Farhan A.',
    initials: 'FA',
    country: 'Chattogram, Bangladesh',
    verified: true,
    rating: 4,
    date: 'May 21, 2025',
    title: 'Great quality for the price',
    text: 'Really happy with this purchase. Took a couple of extra days to arrive but well worth the wait.',
  },
  {
    id: 'r03',
    name: 'Imran H.',
    initials: 'IH',
    country: 'Sylhet, Bangladesh',
    verified: false,
    rating: 5,
    date: 'May 9, 2025',
    title: 'Worth every taka',
    text: 'This has quickly become something I use daily. Build quality is noticeably better than I expected.',
  },
  {
    id: 'r04',
    name: 'Rafiul K.',
    initials: 'RK',
    country: 'Dhaka, Bangladesh',
    verified: true,
    rating: 5,
    date: 'April 28, 2025',
    title: 'Premium feel',
    text: 'You can tell the difference in quality compared to cheaper alternatives. Holds up well with regular use.',
  },
  {
    id: 'r05',
    name: 'Sajid M.',
    initials: 'SM',
    country: 'Khulna, Bangladesh',
    verified: true,
    rating: 4,
    date: 'April 14, 2025',
    title: 'Solid everyday pick',
    text: 'Does exactly what it\'s supposed to. Customer support was also quick to answer a question I had before ordering.',
  },
  {
    id: 'r06',
    name: 'Nabil S.',
    initials: 'NS',
    country: 'Dhaka, Bangladesh',
    verified: false,
    rating: 5,
    date: 'March 30, 2025',
    title: 'Will buy again',
    text: 'Delivery was quick and the packaging felt premium. The product itself exceeded my expectations.',
  },
];

export function getReviewsForProduct() {
  return reviewPool;
}

export function getReviewsSummary() {
  const total = reviewPool.length;
  const average = reviewPool.reduce((sum, review) => sum + review.rating, 0) / total;

  return { average, total };
}
