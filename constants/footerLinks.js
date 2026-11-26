// constants/footerLinks.js
export const footerColumns = [
  {
    title: 'Shop',
    links: [
      { label: 'All Products', href: '/shop' },
      { label: 'Electronics', href: '/shop?category=electronics' },
      { label: 'Home & Kitchen', href: '/shop?category=home-kitchen' },
      { label: 'Beauty & Personal Care', href: '/shop?category=beauty-personal-care' },
      { label: 'Sports & Outdoor', href: '/shop?category=sports-outdoor' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Blog', href: '/read-into' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
  {
    title: 'Customer Care',
    links: [
      { label: 'FAQs', href: '/faqs' },
      { label: 'Track Your Order', href: '/track-order' },
      // { label: 'Size Guide', href: '/size-guide' }, // hidden for now
      { label: 'Shipping & Delivery', href: '/shipping' },
      { label: 'Returns & Exchanges', href: '/returns' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms of Service', href: '/terms-of-service' },
    ],
  },
  {
    title: 'Get in Touch',
    links: [
      { label: 'support@medbidsolutions.com', href: 'mailto:support@medbidsolutions.com' },
      { label: '+880 1570-237565', href: 'tel:+8801570237565' },
      { label: 'Dhaka, Bangladesh', href: '#' },
    ],
  },
];