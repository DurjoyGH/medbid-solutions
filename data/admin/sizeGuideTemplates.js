// data/admin/sizeGuideTemplates.js
// Mock starter templates for the admin Size Guide Templates page (Step 1).
// These aren't tied to any product — they're reusable starting points an
// admin can copy into a product's own Size / Spec Guide field (built into
// the Products page form), since sizeGuide is a per-product field, not a
// shared per-category chart (see data/products/productsData.js — a laptop's
// storage comparison and a jacket's chest-size chart share nothing).

export const initialTemplates = [
  {
    id: 'tpl-clothing-mlxl',
    name: 'Clothing Size Chart (M/L/XL)',
    tag: 'Sports & Outdoor',
    description: 'Standard chest-size reference for jackets and other upper-body apparel.',
    headers: ['Size', 'Chest (in)'],
    rows: [['M', '38–40'], ['L', '40–42'], ['XL', '42–44']],
    tips: 'If between sizes, size up for a more comfortable layering fit.',
  },
  {
    id: 'tpl-storage-comparison',
    name: 'Storage Capacity Comparison',
    tag: 'Electronics',
    description: 'Use for laptops, phones, or any product sold in multiple storage tiers.',
    headers: ['Storage', 'Best For'],
    rows: [['256GB SSD', 'Everyday browsing & office work'], ['512GB SSD', 'Larger files, light editing, more apps']],
    tips: 'Go for the higher tier if the customer plans to store a lot of media or software locally.',
  },
  {
    id: 'tpl-furniture-dimensions',
    name: 'Furniture Dimensions',
    tag: 'Home & Kitchen',
    description: 'Use for shelving, tables, or any furniture sold in multiple sizes.',
    headers: ['Option', 'Height', 'Shelves'],
    rows: [['3-Shelf', '110cm', '3'], ['5-Shelf', '180cm', '5']],
    tips: 'Measure the intended space before choosing a larger option.',
  },
  {
    id: 'tpl-capacity-ml',
    name: 'Volume / Capacity Comparison (ml)',
    tag: 'Beauty & Personal Care',
    description: 'Use for fragrances, serums, or any liquid product sold in multiple sizes.',
    headers: ['Size', 'Approx. Uses'],
    rows: [['50ml', '~500 sprays'], ['100ml', '~1000 sprays']],
    tips: 'Smaller sizes are a good way to try a scent before committing to a larger bottle.',
  },
];
