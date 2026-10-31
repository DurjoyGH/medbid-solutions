// scripts/seed-rbac.js
// Run once after deploying this schema: `node -r dotenv/config scripts/seed-rbac.js`
import mongoose from 'mongoose';
import dbConnect from '../lib/mongodb.js';
import Permission from '../models/Permission.js';
import Role from '../models/Role.js';
import AdminUser from '../models/AdminUser.js';

const PERMISSION_GROUPS = [
  { group: 'Overview', items: ['Dashboard', 'Analytics & Reports'] },
  { group: 'Catalog', items: ['Products', 'Bulk Import', 'Categories', 'Brands', 'Size Guide Templates'] },
  { group: 'Commerce', items: ['Orders', 'Returns & Refunds', 'Customers', 'Coupons & Discounts'] },
  { group: 'Content & Marketing', items: ['Homepage & Banners', 'Blog', 'Policies & FAQs', 'Contact Inquiries'] },
  { group: 'System', items: ['Admin Accounts & Roles', 'Audit Logs', 'Settings'] },
];
const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((g) => g.items);

const SYSTEM_ROLES = [
  { name: 'Super Admin', slug: 'super_admin', description: 'Full, unrestricted access to every admin module.', permissions: ALL_PERMISSIONS },
  { name: 'Editor', slug: 'editor', description: 'Manages catalog and content.', permissions: ['Dashboard', 'Analytics & Reports', 'Products', 'Categories', 'Brands', 'Size Guide Templates', 'Homepage & Banners', 'Blog', 'Policies & FAQs', 'Contact Inquiries'] },
  { name: 'Order Manager', slug: 'order_manager', description: 'Handles orders, returns, and customer support.', permissions: ['Dashboard', 'Analytics & Reports', 'Orders', 'Returns & Refunds', 'Customers'] },
  { name: 'Viewer', slug: 'viewer', description: 'Read-only reporting access.', permissions: ['Dashboard', 'Analytics & Reports'] },
];

async function seed() {
  await dbConnect();

  for (const group of PERMISSION_GROUPS) {
    for (const item of group.items) {
      const code = item.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      await Permission.updateOne({ code }, { code, label: item, group: group.group }, { upsert: true });
    }
  }
  console.log(`Seeded ${ALL_PERMISSIONS.length} permissions.`);

  for (const roleDef of SYSTEM_ROLES) {
    await Role.updateOne(
      { slug: roleDef.slug },
      { $set: { name: roleDef.name, description: roleDef.description, permissions: roleDef.permissions, isSystemRole: true } },
      { upsert: true }
    );
  }
  console.log('Seeded 4 system roles.');

  const superAdminRole = await Role.findOne({ slug: 'super_admin' });
  const existingSuperAdmin = await AdminUser.findOne({ role: superAdminRole._id });

  if (!existingSuperAdmin) {
    const bootstrapEmail = process.env.BOOTSTRAP_ADMIN_EMAIL || 'admin@medbidsolutions.com';
    const bootstrapPassword = process.env.BOOTSTRAP_ADMIN_PASSWORD || 'ChangeMe123!';
    await AdminUser.create({ name: 'Super Admin', email: bootstrapEmail, password: bootstrapPassword, role: superAdminRole._id });
    console.log(`Created bootstrap Super Admin: ${bootstrapEmail} — CHANGE THIS PASSWORD IMMEDIATELY.`);
  } else {
    console.log('A Super Admin account already exists — skipping bootstrap account creation.');
  }

  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
