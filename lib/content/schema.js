// lib/content/schema.js — what each public information page is made of. The admin
// editor draws its form from this and the server checks every save against it.
// Browser-safe.

export const ICON_NAMES = ['shield', 'truck', 'clock', 'pin', 'package', 'star', 'users', 'refresh', 'check', 'cross', 'phone', 'mail', 'lock', 'heart'];

const text = (label, max, extra = {}) => ({ type: 'text', label, max, ...extra });
const area = (label, max, extra = {}) => ({ type: 'textarea', label, max, ...extra });
const required = (field) => ({ ...field, required: true });
const group = (label, fields) => ({ type: 'group', label, fields });
const list = (label, itemLabel, item, extra = {}) => ({ type: 'list', label, itemLabel, item, min: 0, max: 20, ...extra });
const record = (fields) => ({ type: 'group', fields });
const icon = { type: 'icon', label: 'Icon' };

const hero = group('Page heading', {
  title: required(text('Title', 80)),
  intro: area('Introduction', 600),
});

const highlights = list('Highlight cards', 'Card', record({
  icon,
  title: required(text('Title', 60)),
  body: required(area('Text', 200)),
}), { max: 4, titleField: 'title', hint: 'Up to 4 cards under the heading.' });

const sections = list('Sections', 'Section', record({
  title: required(text('Section title', 120)),
  items: list('Points', 'Point', record({
    heading: text('Heading (optional)', 120),
    text: required(area('Text', 3000)),
  }), { min: 1, max: 30, titleField: 'heading', fallbackField: 'text' }),
}), { min: 1, max: 30, titleField: 'title', unique: 'title' });

const button = (withBody) => group('Bottom banner', {
  title: required(text('Title', 80)),
  ...(withBody ? { body: area('Text', 200) } : {}),
  label: required(text('Button text', 40)),
});

const checklist = (label) => group(label, {
  title: required(text('Title', 80)),
  items: list('Points', 'Point', required(text('Point', 200)), { min: 1, max: 15 }),
});

const legal = { hero, sections };

export const CONTENT_PAGES = [
  {
    key: 'about',
    label: 'About Us',
    route: '/about',
    fields: {
      hero,
      stats: list('Key figures', 'Figure', record({ icon, value: required(text('Figure', 20)), label: required(text('What it counts', 40)) }), { max: 4, titleField: 'label' }),
      story: group('Our story', {
        heading: required(text('Heading', 120)),
        paragraphs: list('Paragraphs', 'Paragraph', required(area('Paragraph', 1500)), { min: 1, max: 6 }),
        buttonLabel: required(text('Button text (opens the shop)', 40)),
        image: { type: 'image', label: 'Picture', required: true },
        imageAlt: required(text('Picture description (for screen readers)', 120)),
      }),
      values: group('Values', {
        heading: required(text('Heading', 80)),
        items: list('Values', 'Value', record({ title: required(text('Title', 80)), body: required(area('Text', 800)) }), { min: 1, max: 8, titleField: 'title' }),
      }),
    },
  },
  {
    key: 'faqs',
    label: 'FAQs',
    route: '/faqs',
    fields: {
      hero,
      groups: list('Question groups', 'Group', record({
        name: required(text('Group name', 60)),
        items: list('Questions', 'Question', record({
          question: required(text('Question', 200)),
          answer: required(area('Answer', 2000)),
          isActive: { type: 'switch', label: 'Show on the website' },
        }), { max: 40, titleField: 'question' }),
      }), { max: 12, titleField: 'name', unique: 'name' }),
      cta: button(true),
    },
  },
  { key: 'terms-of-service', label: 'Terms of Service', route: '/terms-of-service', dated: true, fields: legal },
  { key: 'privacy-policy', label: 'Privacy Policy', route: '/privacy-policy', dated: true, fields: legal },
  { key: 'shipping', label: 'Shipping & Delivery', route: '/shipping', dated: true, fields: { hero, highlights, sections, cta: button(false) } },
  {
    key: 'returns',
    label: 'Returns & Refunds',
    route: '/returns',
    dated: true,
    fields: {
      hero,
      highlights,
      eligible: checklist('Can be returned'),
      notEligible: checklist('Cannot be returned'),
      steps: group('How to return', {
        title: required(text('Title', 80)),
        items: list('Steps', 'Step', record({ heading: required(text('Step title', 80)), body: required(area('Text', 500)) }), { min: 1, max: 8, titleField: 'heading' }),
      }),
      refunds: group('Refund times', {
        title: required(text('Title', 80)),
        rows: list('Payment methods', 'Method', record({ method: required(text('Payment method', 80)), timeline: required(text('How long', 120)) }), { min: 1, max: 10, titleField: 'method' }),
      }),
      cta: button(false),
    },
  },
];

export const findContentPage = (key) => CONTENT_PAGES.find((page) => page.key === key) || null;

/** An empty value of a field, for a newly added item. */
export function emptyValue(field) {
  if (field.type === 'group') return Object.fromEntries(Object.entries(field.fields).map(([name, child]) => [name, emptyValue(child)]));
  if (field.type === 'list') return field.min ? [emptyValue(field.item)] : [];
  if (field.type === 'switch') return true;
  if (field.type === 'icon') return ICON_NAMES[0];
  return '';
}
