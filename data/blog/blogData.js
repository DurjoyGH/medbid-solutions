// data/blog/blogData.js
// Mock blog catalog for the MVP (Step 1 — Frontend). Real posts will come
// from a proper Blog model/API in Step 2/3 (FR-026: create, edit, publish,
// unpublish, with SEO metadata). This route stays at /read-into to match
// existing nav links, but now serves as the real Blog module.
//
// `status` added so FR-026's publish/unpublish requirement is real: the
// public listing, detail page, and homepage teaser all filter to
// status === 'Published' — a Draft post exists here but isn't reachable
// anywhere on the live site.

export const blogCategories = ['Guides', 'Payments & Shipping', 'Buying Tips', 'Company News'];

export const blogPosts = [
  {
    id: 'b01',
    slug: 'how-to-track-your-order',
    title: 'How to Track Your Order in 3 Easy Steps',
    category: 'Guides',
    author: 'MedBid Solutions Team',
    publishedAt: '2026-08-20',
    status: 'Published',
    coverImage: 'https://picsum.photos/seed/novamart-blog-track/1200/800',
    excerpt: 'From order number to doorstep — here is exactly how to follow your package every step of the way, no account required.',
    seoTitle: 'How to Track Your MedBid Solutions Order | MedBid Solutions Blog',
    seoDescription: 'Learn how to track any MedBid Solutions order using just your order number and phone number, no login needed.',
    sections: [
      {
        title: 'Find Your Order Number',
        image: 'https://picsum.photos/seed/novamart-blog-track-1/900/1100',
        content: 'Every order confirmation — whether by email or SMS — includes a unique order number starting with "ORD-". Keep this handy; it\'s the fastest way to look up your delivery status at any time.',
      },
      {
        title: 'Use Our Public Tracker',
        image: 'https://picsum.photos/seed/novamart-blog-track-2/900/1100',
        content: 'Head to the Track Your Order page and enter your order number along with the phone number used at checkout. No account or login is required — this works for both guest and registered orders alike.',
      },
      {
        title: 'Watch It Move',
        image: 'https://picsum.photos/seed/novamart-blog-track-3/900/1100',
        content: 'Your order moves through clear stages — Processing, Out for Delivery, and Delivered. If a courier reference is available, you\'ll see it listed right alongside your status for extra peace of mind.',
      },
    ],
    closingText: 'Questions about a specific order? Our support team is always one message away.',
  },
  {
    id: 'b02',
    slug: 'a-buyers-guide-to-choosing-the-right-payment-method',
    title: "A Buyer's Guide to Choosing the Right Payment Method",
    category: 'Payments & Shipping',
    author: 'MedBid Solutions Team',
    publishedAt: '2026-07-30',
    status: 'Published',
    coverImage: 'https://picsum.photos/seed/novamart-blog-payments/1200/800',
    excerpt: 'Cash on Delivery, mobile wallets, or card — here\'s how to pick the payment method that actually fits how you shop.',
    seoTitle: "Choosing a Payment Method on MedBid Solutions | MedBid Solutions Blog",
    seoDescription: 'A quick guide to Cash on Delivery, bKash, Nagad, Rocket, card and SSLCommerz payments on MedBid Solutions.',
    sections: [
      {
        title: 'Cash on Delivery, Still King',
        image: 'https://picsum.photos/seed/novamart-blog-payments-1/900/1100',
        content: 'Cash on Delivery remains the most popular option for a reason: you only pay once the order is in your hands. It\'s the safest choice if you\'re ordering from us for the first time.',
      },
      {
        title: 'Going Digital with Mobile Wallets & Cards',
        image: 'https://picsum.photos/seed/novamart-blog-payments-2/900/1100',
        content: 'bKash, Nagad, and Rocket let you pay instantly from your phone, while card and SSLCommerz checkout suit larger orders or when you\'d rather not handle cash at the door. All digital payments are confirmed instantly, so your order moves to processing right away.',
      },
    ],
    closingText: 'Whichever method you choose, your order total and delivery timeline stay exactly the same.',
  },
  {
    id: 'b03',
    slug: '5-tips-for-a-faster-checkout-experience',
    title: '5 Tips for a Faster Checkout Experience',
    category: 'Buying Tips',
    author: 'MedBid Solutions Team',
    publishedAt: '2026-07-15',
    status: 'Published',
    coverImage: 'https://picsum.photos/seed/novamart-blog-checkout/1200/800',
    excerpt: 'A few small habits that shave real minutes off your next checkout, whether you\'re a guest or a regular.',
    seoTitle: 'Faster Checkout Tips | MedBid Solutions Blog',
    seoDescription: 'Simple tips to speed up checkout on MedBid Solutions — from saving your address to picking a payment method in advance.',
    sections: [
      {
        title: 'Save Your Details Once',
        image: 'https://picsum.photos/seed/novamart-blog-checkout-1/900/1100',
        content: 'Creating an account takes under a minute and saves your address for every future order — most returning customers finish checkout in three steps or fewer.',
      },
      {
        title: 'Know Your Payment Method Before You Start',
        image: 'https://picsum.photos/seed/novamart-blog-checkout-2/900/1100',
        content: 'Deciding between Cash on Delivery and a digital wallet before you reach the payment step means less back-and-forth, and a smoother path to order confirmation.',
      },
    ],
    closingText: 'Small habits, faster checkouts — every time you shop with us.',
  },
  {
    id: 'b04',
    slug: 'return-and-refund-policy-what-you-need-to-know',
    title: 'Return & Refund Policy: What You Need to Know',
    category: 'Guides',
    author: 'MedBid Solutions Team',
    publishedAt: '2026-06-28',
    status: 'Published',
    coverImage: 'https://picsum.photos/seed/novamart-blog-returns/1200/800',
    excerpt: 'Changed your mind, or something arrived not quite right? Here\'s exactly how returns and refunds work.',
    seoTitle: 'MedBid Solutions Return & Refund Policy Explained | MedBid Solutions Blog',
    seoDescription: 'How to request a return, what qualifies, and how refunds are processed on MedBid Solutions.',
    sections: [
      {
        title: 'The 7-Day Window',
        image: 'https://picsum.photos/seed/novamart-blog-returns-1/900/1100',
        content: 'Once your order is marked Delivered, you have 7 days to request a return, provided the item is unused and still in its original packaging. You can start a request right from your Order History.',
      },
      {
        title: 'How Refunds Are Processed',
        image: 'https://picsum.photos/seed/novamart-blog-returns-2/900/1100',
        content: 'Every return request is reviewed by our team before approval. Once approved, refunds for digital payments are returned to your original payment method; Cash on Delivery orders are refunded via bank transfer or mobile wallet payout instead.',
      },
    ],
    closingText: 'You can track the status of your return the same way you track a delivery — right from your account.',
  },
  {
    id: 'b05',
    slug: 'own-fleet-vs-courier-delivery-whats-the-difference',
    title: "Own-Fleet vs. Courier Delivery: What's the Difference?",
    category: 'Payments & Shipping',
    author: 'MedBid Solutions Team',
    publishedAt: '2026-06-10',
    status: 'Published',
    coverImage: 'https://picsum.photos/seed/novamart-blog-delivery/1200/800',
    excerpt: 'Two ways your order can reach you — here\'s how we decide which one to offer at checkout.',
    seoTitle: 'MedBid Solutions Delivery Options Explained | MedBid Solutions Blog',
    seoDescription: 'The difference between own-fleet delivery and courier partners like Pathao, and how MedBid Solutions calculates shipping cost.',
    sections: [
      {
        title: 'Courier Partners, Nationwide',
        image: 'https://picsum.photos/seed/novamart-blog-delivery-1/900/1100',
        content: 'For most of the country, your order travels through a trusted courier partner. Shipping cost is calculated automatically based on your delivery zone and the weight of your order — no guesswork, no surprise fees.',
      },
      {
        title: 'Own-Fleet, Where Available',
        image: 'https://picsum.photos/seed/novamart-blog-delivery-2/900/1100',
        content: 'In select coverage areas, our own delivery team can offer faster turnaround than a third-party courier. When available, you\'ll see it as an option right at checkout alongside your courier choices.',
      },
    ],
    closingText: 'Either way, you\'ll always see a clear delivery estimate before you confirm your order.',
  },
  {
    id: 'b06',
    slug: 'how-we-keep-every-order-secure',
    title: 'How We Keep Every Order Secure',
    category: 'Company News',
    author: 'MedBid Solutions Team',
    publishedAt: '2026-05-22',
    status: 'Published',
    coverImage: 'https://picsum.photos/seed/novamart-blog-security/1200/800',
    excerpt: 'A quick look at what happens behind the scenes to keep your payments, data, and orders safe.',
    seoTitle: 'How MedBid Solutions Keeps Your Orders Secure | MedBid Solutions Blog',
    seoDescription: 'An inside look at the security measures protecting every MedBid Solutions checkout and account.',
    sections: [
      {
        title: 'Encrypted, End to End',
        image: 'https://picsum.photos/seed/novamart-blog-security-1/900/1100',
        content: 'Every page on MedBid Solutions, from browsing to checkout, runs over an encrypted connection. Your payment details are never stored in plain text, and passwords are hashed using modern, industry-standard methods.',
      },
      {
        title: 'Reviews You Can Trust',
        image: 'https://picsum.photos/seed/novamart-blog-security-2/900/1100',
        content: 'Only customers with a verified, delivered order can leave a product review — so the ratings you see reflect real experiences, not anonymous noise.',
      },
    ],
    closingText: 'Security isn\'t a feature we bolt on — it\'s built into every order from the start.',
  },
  {
    id: 'b07',
    slug: '4-signs-youre-getting-a-genuine-deal-during-a-sale',
    title: "4 Signs You're Getting a Genuine Deal During a Sale",
    category: 'Buying Tips',
    author: 'MedBid Solutions Team',
    publishedAt: '2026-05-03',
    status: 'Published',
    coverImage: 'https://picsum.photos/seed/novamart-blog-deals/1200/800',
    excerpt: 'Not every "sale" is a real discount. Here\'s what to actually check before you add something to your bag.',
    seoTitle: 'How to Spot a Real Deal on MedBid Solutions | MedBid Solutions Blog',
    seoDescription: 'A short guide to identifying genuine discounts and using coupons effectively when shopping on MedBid Solutions.',
    sections: [
      {
        title: 'Compare the Strikethrough Price',
        image: 'https://picsum.photos/seed/novamart-blog-deals-1/900/1100',
        content: 'On every discounted product, you\'ll see the original price struck through next to the current one — so the actual savings are always transparent, not hidden in fine print.',
      },
      {
        title: 'Stack a Coupon Where It Applies',
        image: 'https://picsum.photos/seed/novamart-blog-deals-2/900/1100',
        content: 'Coupons on MedBid Solutions show their minimum order value and validity window upfront at checkout, so you\'ll always know exactly why a code did or didn\'t apply.',
      },
    ],
    closingText: 'A good deal should be obvious, not something you have to dig for.',
  },
  {
    id: 'b08',
    slug: 'meet-novamart-one-marketplace-every-category',
    title: 'Meet MedBid Solutions: One Marketplace, Every Category',
    category: 'Company News',
    author: 'MedBid Solutions Team',
    publishedAt: '2026-04-18',
    status: 'Published',
    coverImage: 'https://picsum.photos/seed/novamart-blog-about/1200/800',
    excerpt: 'A short introduction to what we\'re building, and why we started with electronics, home, and beauty.',
    seoTitle: 'About MedBid Solutions | MedBid Solutions Blog',
    seoDescription: 'An introduction to MedBid Solutions, our catalog, and what we\'re building toward.',
    sections: [
      {
        title: 'Why We Started Here',
        image: 'https://picsum.photos/seed/novamart-blog-about-1/900/1100',
        content: 'We built MedBid Solutions to bring everyday essentials — electronics, home goods, beauty, and more — into one place, backed by secure payments and dependable delivery across the country.',
      },
      {
        title: 'What Comes Next',
        image: 'https://picsum.photos/seed/novamart-blog-about-2/900/1100',
        content: 'Our catalog is growing every week. If there\'s a category or brand you\'d like to see on MedBid Solutions, our support team is always happy to hear about it.',
      },
    ],
    closingText: 'Thanks for shopping with us — we\'re just getting started.',
  },
];
