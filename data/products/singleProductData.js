import { products } from './productsData';

const categoryDetails = {
  topwear: {
    materials:
      'Cut from carefully sourced cotton and finished with reinforced seams, built to outlast the season.',
    care: [
      'Machine wash cold with like colors',
      'Do not bleach',
      'Tumble dry low or hang to dry',
      'Warm iron if needed, avoiding any prints or embroidery',
    ],
    specifications: ['Regular fit', 'Pre-shrunk fabric', 'Reinforced seams', 'Made in Bangladesh'],
    sizeGuideNote:
      'Our topwear is cut to a true, regular fit. If you prefer a relaxed silhouette, we recommend sizing up.',
    faq: [
      {
        question: 'Does this run true to size?',
        answer: 'Yes, this piece fits true to size. Refer to the size guide for exact measurements.',
      },
      {
        question: 'Will the colour fade after washing?',
        answer: 'Our garment-dyed pieces are pre-washed to minimise fading with proper care.',
      },
    ],
  },
  bottomwear: {
    materials: 'Woven from a durable cotton blend, structured to hold its shape wear after wear.',
    care: [
      'Machine wash cold, inside out',
      'Do not bleach',
      'Line dry away from direct sunlight',
      'Warm iron on reverse side only',
    ],
    specifications: ['Mid-rise fit', 'Tapered leg', 'Reinforced waistband', 'Made in Bangladesh'],
    sizeGuideNote:
      'Sized to sit at the natural waist with a tapered leg. Refer to the size guide for inseam and waist measurements.',
    faq: [
      {
        question: 'Is there stretch in the fabric?',
        answer: 'Most of our bottomwear includes a small percentage of elastane for ease of movement.',
      },
      {
        question: 'Can the length be altered?',
        answer: 'Yes, we recommend a tailor for hemming if a shorter length is preferred.',
      },
    ],
  },
  'outer-layers': {
    materials: 'Crafted from premium materials selected for everyday durability.',
    care: [
      'Wipe clean with a soft, dry cloth',
      'Keep away from prolonged direct sunlight',
      'Store in the provided pouch when not in use',
    ],
    specifications: ['Compact design', 'Durable hardware', 'Made in Bangladesh'],
    sizeGuideNote: 'This is a one-size accessory. Refer to the product details for exact dimensions.',
    faq: [
      {
        question: 'Is this true to size?',
        answer: 'Yes, this accessory follows a standard, one-size fit.',
      },
      {
        question: 'Does it come gift boxed?',
        answer: 'Select gift wrap at checkout for a complimentary 64/4 Ateliers gift box.',
      },
    ],
  },
};

function buildGalleryImages(images, count = 6) {
  if (!images?.length) return [];

  const extensionMatch = images[0].match(/\.(jpg|jpeg|png)$/i);
  const extension = extensionMatch ? extensionMatch[0] : '.jpg';
  const basePath = images[0].replace(/-\d+\.(jpg|jpeg|png)$/i, '');

  return Array.from({ length: count }, (_, index) => `${basePath}-${index + 1}${extension}`);
}

export function getProductBySlug(slug) {
  const base = products.find((item) => item.slug === slug || item.id === slug);
  if (!base) return null;

  const details = categoryDetails[base.category] ?? categoryDetails.topwear;
  const stock = base.id.endsWith('0') ? 'low-stock' : 'in-stock';

  return {
    ...base,
    sku: `64-4-${base.id.toUpperCase()}`,
    stock,
    images: buildGalleryImages(base.images),
    shortDescription: base.description,
    specifications: details.specifications,
    materials: details.materials,
    care: details.care,
    sizeGuideNote: details.sizeGuideNote,
    faq: details.faq,
    tags: [base.collection, base.type, base.category],
    estimatedDelivery: 'Estimated delivery in 3–5 business days',
    shippingNotice: 'Free shipping within Dhaka on orders over ৳5,000.',
    returnPolicy: 'No return is possible after purchasing the product.',
  };
}

export function getAllProductSlugs() {
  return products.map((product) => product.slug);
}
