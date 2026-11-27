// lib/settings/integrations.js — which services have credentials. Reports
// presence only: values are never read into a response.
const has = (...names) => names.every((name) => Boolean(process.env[name]));

export function integrationStatus() {
  return [
    { name: 'Email (SMTP)', configured: has('EMAIL_USER') && (has('EMAIL_PASSWORD') || has('SMTP_HOST')), detail: 'Verification codes, order emails and admin alerts.' },
    { name: 'Cloudinary', configured: has('CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'), detail: 'Product, brand and blog image uploads.' },
    { name: 'Pathao Courier', configured: has('PATHAO_BASE_URL', 'PATHAO_CLIENT_ID', 'PATHAO_CLIENT_SECRET', 'PATHAO_USERNAME', 'PATHAO_PASSWORD'), detail: 'Delivery locations and parcel creation.' },
    { name: 'Google sign-in', configured: has('GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'), detail: 'Customer social login.' },
    { name: 'Facebook sign-in', configured: has('FACEBOOK_CLIENT_ID', 'FACEBOOK_CLIENT_SECRET'), detail: 'Customer social login.' },
  ];
}
