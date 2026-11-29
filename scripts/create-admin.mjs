// Creates a Super Admin, or resets one: npm run create-admin
//
// It asks for the email and password, so neither is written in a file or kept in
// the terminal history. It also sets up the permissions and built-in roles, so it
// is the only step needed on a new database. It uses MONGODB_URI from .env.
import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { ADMIN_PASSWORD_MIN_LENGTH, EMAIL_PATTERN, PASSWORD_PATTERN } from '../constants/auth.js';

const PERMISSION_GROUPS = [
  { group: 'Overview', items: ['Dashboard', 'Analytics & Reports'] },
  { group: 'Catalog', items: ['Products', 'Bulk Import', 'Categories', 'Brands', 'Size Guide Templates'] },
  { group: 'Commerce', items: ['Orders', 'Returns & Refunds', 'Customers', 'Coupons & Discounts'] },
  { group: 'Content & Marketing', items: ['Homepage & Banners', 'Blog', 'Policies & FAQs', 'Contact Inquiries'] },
  { group: 'System', items: ['Admin Accounts & Roles', 'Audit Logs', 'Settings'] },
];
const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((g) => g.items);

// Built-in roles cannot be edited in the admin panel, so they are set here.
const SYSTEM_ROLES = [
  { name: 'Super Admin', slug: 'super_admin', description: 'Full, unrestricted access to every admin module.', permissions: ALL_PERMISSIONS },
  { name: 'Editor', slug: 'editor', description: 'Manages catalog and content.', permissions: ['Dashboard', 'Analytics & Reports', 'Products', 'Categories', 'Brands', 'Size Guide Templates', 'Homepage & Banners', 'Blog', 'Policies & FAQs', 'Contact Inquiries'] },
  { name: 'Order Manager', slug: 'order_manager', description: 'Handles orders, returns, and customer support.', permissions: ['Dashboard', 'Analytics & Reports', 'Orders', 'Returns & Refunds', 'Customers'] },
  { name: 'Viewer', slug: 'viewer', description: 'Read-only reporting access.', permissions: ['Dashboard', 'Analytics & Reports'] },
];

// Nothing is echoed while a password is typed.
let hidden = false;
const screen = new Writable({
  write(chunk, encoding, done) {
    if (!hidden) process.stdout.write(chunk, encoding);
    done();
  },
});
let prompt;

const ask = async (question) => (await prompt.question(question)).trim();

async function askPassword(question) {
  process.stdout.write(question);
  hidden = true;
  try {
    return await prompt.question('');
  } finally {
    hidden = false;
    process.stdout.write('\n');
  }
}

async function chooseEmail(AdminUser, User) {
  for (;;) {
    const email = (await ask('Admin email: ')).toLowerCase();
    if (!EMAIL_PATTERN.test(email)) {
      console.log('  Please enter a valid email address.');
      continue;
    }
    const admin = await AdminUser.findOne({ email });
    if (admin) {
      const answer = await ask('  This admin already exists. Set a new password and make it Super Admin? (y/N): ');
      if (answer.toLowerCase() === 'y') return { email, admin };
      continue;
    }
    // Sign-in checks admins first, so this would lock the customer out of their account.
    if (await User.exists({ email })) {
      console.log('  A customer account already uses this email. Use a different one.');
      continue;
    }
    return { email, admin: null };
  }
}

async function choosePassword() {
  for (;;) {
    const password = await askPassword(`Password (at least ${ADMIN_PASSWORD_MIN_LENGTH} characters, with a letter and a number): `);
    if (password.length < ADMIN_PASSWORD_MIN_LENGTH || !PASSWORD_PATTERN.test(password)) {
      console.log('  That password is too weak.');
      continue;
    }
    if (password !== (await askPassword('Type the password again: '))) {
      console.log('  The two passwords are not the same.');
      continue;
    }
    return password;
  }
}

async function main() {
  if (!process.stdin.isTTY) throw new Error('Run this in a terminal: it asks questions.');
  dotenv.config({ quiet: true });
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set in .env.');

  const [{ default: Permission }, { default: Role }, { default: AdminUser }, { default: User }] = await Promise.all([
    import('../models/Permission.js'),
    import('../models/Role.js'),
    import('../models/AdminUser.js'),
    import('../models/User.js'),
  ]);

  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`Database: "${mongoose.connection.name}" on ${mongoose.connection.host}\n`);

  for (const { group, items } of PERMISSION_GROUPS) {
    for (const label of items) {
      const code = label.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      await Permission.updateOne({ code }, { code, label, group }, { upsert: true });
    }
  }
  for (const { slug, ...role } of SYSTEM_ROLES) {
    await Role.updateOne({ slug }, { $set: { ...role, isSystemRole: true } }, { upsert: true });
  }
  const superAdmin = await Role.findOne({ slug: 'super_admin' });

  prompt = readline.createInterface({ input: process.stdin, output: screen, terminal: true, historySize: 0 });
  prompt.on('SIGINT', () => {
    process.stdout.write('\nCancelled. No admin account was changed.\n');
    process.exit(130);
  });

  const { email, admin } = await chooseEmail(AdminUser, User);
  const name = (await ask(`Name [${admin?.name || 'Super Admin'}]: `)) || admin?.name || 'Super Admin';
  const password = await choosePassword();

  const account = admin || new AdminUser({ email });
  // The model hashes the password when it is saved. A lock or a pending invite is cleared.
  account.set({ name, password, role: superAdmin._id, isActive: true, invitePending: false, failedLoginCount: 0, lockedUntil: undefined, inviteTokenHash: undefined, inviteExpiresAt: undefined });
  await account.save();

  console.log(`\nDone: Super Admin ${admin ? 'updated' : 'created'}: ${email}`);
  console.log('You can sign in at /auth/login.');
}

main()
  .catch((error) => {
    console.error(`\nFailed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    prompt?.close();
    await mongoose.disconnect();
  });
