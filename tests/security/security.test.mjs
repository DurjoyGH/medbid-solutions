// tests/security/security.test.mjs — checks that the fixes from the security audit
// (docs/security/SECURITY_AUDIT_REPORT.md) still hold. Each test tries the attack
// and expects it to be refused.
//
// It WRITES to the database it is given, so it runs only against a local test
// database and a local server, never the live shop:
//
//   1. Start a throwaway MongoDB replica set, e.g.
//        docker run -d --name shop-test -p 127.0.0.1:27018:27017 mongo:8.0 --replSet rs0
//        docker exec shop-test mongosh --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]})'
//   2. Build and start the app with MONGODB_URI pointing at it, CRON_SECRET set,
//      and mail, Cloudinary and Pathao settings left empty.
//   3. MONGODB_URI=... CRON_SECRET=... BASE_URL=http://localhost:3100 npm run test:security
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { MongoClient, ObjectId, Decimal128 } from 'mongodb';

const { MONGODB_URI = '', CRON_SECRET = '', BASE_URL = 'http://localhost:3100' } = process.env;

const isLocal = (url) => /^(mongodb|https?):\/\/(127\.0\.0\.1|localhost)[:/]/.test(url);
if (!isLocal(MONGODB_URI) || !isLocal(BASE_URL)) {
  console.error('Refusing to run: MONGODB_URI and BASE_URL must both point at this computer (127.0.0.1 or localhost).');
  process.exit(1);
}

const money = (n) => Decimal128.fromString(String(n));
const run = crypto.randomBytes(4).toString('hex'); // keeps this run's records apart
const PASSWORD = 'Original-pass-123';
const PLACE = { cityId: '20', zoneId: '172' }; // Jashore / Abhaynagar in data/locations

let client;
let db;
const ids = {};

// --- A minimal browser: keeps cookies per "person" ---------------------------
function browser() {
  const jar = new Map();
  const remember = (res) => {
    for (const line of res.headers.getSetCookie()) {
      const [pair] = line.split(';');
      const [name, ...value] = pair.split('=');
      const expired = /expires=Thu, 01 Jan 1970/i.test(line) || /max-age=0/i.test(line);
      if (expired) jar.delete(name.trim());
      else jar.set(name.trim(), value.join('='));
    }
  };
  const cookie = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  async function call(path, { method = 'GET', json, form, body, headers = {} } = {}) {
    const init = { method, redirect: 'manual', headers: { cookie: cookie(), ...headers } };
    if (json !== undefined) {
      init.body = JSON.stringify(json);
      init.headers['content-type'] = 'application/json';
    } else if (form !== undefined) {
      init.body = new URLSearchParams(form).toString();
      init.headers['content-type'] = 'application/x-www-form-urlencoded';
    } else if (body !== undefined) init.body = body;
    const res = await fetch(BASE_URL + path, init);
    remember(res);
    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch { data = text; }
    return { status: res.status, data };
  }
  async function signIn(email, password, headers = {}) {
    const { data } = await call('/api/auth/csrf');
    await call('/api/auth/callback/credentials', { method: 'POST', form: { csrfToken: data.csrfToken, email, password, json: 'true' }, headers });
    return (await call('/api/auth/session')).data;
  }
  // What the browser's session.update() sends: makes the server check the account again now.
  async function recheckSession() {
    const { data } = await call('/api/auth/csrf');
    await call('/api/auth/session', { method: 'POST', json: { csrfToken: data.csrfToken, data: {} } });
    return (await call('/api/auth/session')).data;
  }
  return { call, signIn, recheckSession };
}

const order = (person, extra = {}) =>
  person.call('/api/orders', {
    method: 'POST',
    json: { paymentMethod: 'Cash on Delivery', shippingAddress: { address: 'House 1, Road 2', ...PLACE }, ...extra },
  });

// --- Test data ---------------------------------------------------------------
async function addProduct(name, price, status = 'Active') {
  const _id = new ObjectId();
  const sku = `SEC-${run}-${_id}`;
  await db.collection('products').insertOne({
    _id, name, slug: `${name.toLowerCase().replace(/\W+/g, '-')}-${run}-${_id}`, sku, status,
    category: ids.leaf, rootCategory: ids.root, brand: ids.brand, price: money(price), salePrice: null,
    images: [], colors: [], createdAt: new Date(), updatedAt: new Date(),
  });
  const variant = new ObjectId();
  await db.collection('productvariants').insertOne({ _id: variant, product: _id, sku, size: null });
  await db.collection('inventories').insertOne({ variant, sku, availableQuantity: 1000, reservedQuantity: 0 });
  return { _id, variant, sku };
}

async function addCustomer(label) {
  const _id = new ObjectId();
  const email = `${label}-${run}@example.test`;
  await db.collection('users').insertOne({
    _id, name: `Test ${label}`, email, password: await bcrypt.hash(PASSWORD, 10), isVerified: true,
    oauthAccounts: [], createdAt: new Date(), updatedAt: new Date(),
  });
  return { _id, email };
}

before(async () => {
  client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db();
  ids.root = new ObjectId();
  ids.leaf = new ObjectId();
  ids.brand = new ObjectId();
  await db.collection('categories').insertMany([
    { _id: ids.root, name: `Root ${run}`, slug: `root-${run}`, parentCategory: null, isActive: true, displayOrder: 0 },
    { _id: ids.leaf, name: `Leaf ${run}`, slug: `leaf-${run}`, parentCategory: ids.root, isActive: true, displayOrder: 0 },
  ]);
  await db.collection('brands').insertOne({ _id: ids.brand, name: `Brand ${run}`, slug: `brand-${run}` });
});

after(async () => {
  await client?.close();
});

// --- Tests -------------------------------------------------------------------

test('SEC-01: a registered checkout charges the live price, not the price saved in the cart', async () => {
  const product = await addProduct('Stethoscope', 1000);
  const customer = await addCustomer('price');
  // Added to the bag during a sale at 10; the sale has ended.
  await db.collection('carts').insertOne({
    user: customer._id,
    items: [{ _id: new ObjectId(), product: product._id, variant: product.variant, sku: product.sku, quantity: 1, unitPriceSnapshot: money(10), colorSnapshot: '', sizeSnapshot: 'No Size' }],
  });
  const person = browser();
  assert.equal((await person.signIn(customer.email, PASSWORD))?.user?.email, customer.email);
  const res = await order(person);
  assert.equal(res.status, 201, JSON.stringify(res.data));
  const saved = await db.collection('orders').findOne({ orderId: res.data.orderId });
  assert.equal(Number(saved.subtotal.toString()), 1000);
});

test('SEC-01: a registered checkout refuses a product that is no longer for sale', async () => {
  const product = await addProduct('Archived item', 500, 'Archived');
  const customer = await addCustomer('archived');
  await db.collection('carts').insertOne({
    user: customer._id,
    items: [{ _id: new ObjectId(), product: product._id, variant: product.variant, sku: product.sku, quantity: 1, unitPriceSnapshot: money(500), colorSnapshot: '', sizeSnapshot: 'No Size' }],
  });
  const person = browser();
  await person.signIn(customer.email, PASSWORD);
  const res = await order(person);
  assert.equal(res.status, 400);
  assert.match(res.data.error, /no longer available/);
});

test('SEC-02: a guest cannot use a once-per-customer coupon twice with the same phone', async () => {
  const product = await addProduct('Gloves', 300);
  const code = `ONCE${run}`.toUpperCase();
  await db.collection('coupons').insertOne({
    code, discountType: 'fixed', discountValue: money(50), minOrderValue: money(0), maxUsageTotal: null, maxUsagePerCustomer: 1,
    validFrom: new Date(Date.now() - 86400000), validUntil: new Date(Date.now() + 86400000), isActive: true,
  });
  const phone = `017${String(Date.now()).slice(-8)}`;
  const guest = () =>
    order(browser(), { guestInfo: { name: 'Guest', phone }, items: [{ productId: String(product._id), quantity: 1 }], couponCode: code });

  const first = await guest();
  assert.equal(first.status, 201, JSON.stringify(first.data));
  const second = await guest();
  assert.equal(second.status, 400);
  assert.match(second.data.error, /maximum number of times/);
});

test('SEC-03: changing the password ends sessions made with the old one', async () => {
  const customer = await addCustomer('session');
  const stolen = browser(); // e.g. a session on a lost or shared computer
  const owner = browser();
  assert.ok((await stolen.signIn(customer.email, PASSWORD))?.user);
  assert.ok((await owner.signIn(customer.email, PASSWORD))?.user);

  const change = await owner.call('/api/users/password', { method: 'PUT', json: { currentPassword: PASSWORD, newPassword: 'Changed-pass-456' } });
  assert.equal(change.status, 200, JSON.stringify(change.data));

  const after = await stolen.recheckSession();
  assert.ok(!after?.user, 'the old session must no longer be signed in');
  assert.equal((await stolen.call('/api/users/profile')).status, 401);

  // What the settings page does next: sign in again with the new password.
  assert.ok((await owner.signIn(customer.email, 'Changed-pass-456'))?.user);
  assert.equal((await owner.call('/api/users/profile')).status, 200);
});

test('SEC-08: guessing the current password is limited', async () => {
  const customer = await addCustomer('guess');
  const person = browser();
  await person.signIn(customer.email, PASSWORD);
  const statuses = [];
  for (let i = 0; i < 11; i += 1) {
    statuses.push((await person.call('/api/users/password', { method: 'PUT', json: { currentPassword: `wrong-${i}`, newPassword: 'Another-pass-789' } })).status);
  }
  assert.deepEqual(statuses.slice(0, 10), Array(10).fill(400));
  assert.equal(statuses[10], 429);
  // A value that is not text is refused cleanly, not with a server error.
  const odd = await browser().call('/api/users/password', { method: 'PUT', json: { currentPassword: { $gt: '' }, newPassword: 1 } });
  assert.notEqual(odd.status, 500);
});

test('SEC-04: the product list will not return more than 500 at once', async () => {
  const docs = [];
  for (let i = 0; i < 505; i += 1) {
    docs.push({
      name: `Bulk ${i}`, slug: `bulk-${run}-${i}`, sku: `BULK-${run}-${i}`, status: 'Active', category: ids.leaf, rootCategory: ids.root,
      brand: ids.brand, price: money(1), salePrice: null, images: [], colors: [], createdAt: new Date(),
    });
  }
  await db.collection('products').insertMany(docs);
  const big = await browser().call('/api/products?limit=100000');
  assert.equal(big.status, 200);
  assert.equal(big.data.products.length, 500);
  // A negative page used to reach the database as a negative skip (a server error).
  assert.equal((await browser().call('/api/products?limit=2&page=-1')).status, 200);
});

test('SEC-05: the admin sign-in log records the address the proxy added, not one the visitor wrote', async () => {
  const roleId = new ObjectId();
  await db.collection('roles').insertOne({ _id: roleId, name: `Uploader ${run}`, slug: `uploader_${run}`, permissions: ['Products'], isSystemRole: false });
  const email = `admin-${run}@example.test`;
  await db.collection('adminusers').insertOne({
    name: 'Test admin', email, password: await bcrypt.hash(PASSWORD, 10), role: roleId, isActive: true, failedLoginCount: 0,
  });
  const admin = browser();
  const session = await admin.signIn(email, PASSWORD, { 'x-forwarded-for': '6.6.6.6, 7.7.7.7' });
  assert.equal(session?.user?.accountType, 'admin');
  const entry = await db.collection('loginactivities').findOne({ email, success: true });
  assert.notEqual(entry.ipAddress, '6.6.6.6');

  // SEC-07: an SVG is not accepted as a picture.
  const form = new FormData();
  form.append('images', new Blob(['<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'], { type: 'image/svg+xml' }), 'x.svg');
  const upload = await admin.call('/api/admin/upload', { method: 'POST', body: form });
  assert.equal(upload.status, 400);
});

test('SEC-06: maintenance routes need the exact secret', async () => {
  const anyone = browser();
  assert.equal((await anyone.call('/api/dev/reset-pathao', { method: 'POST' })).status, 401);
  assert.equal((await anyone.call('/api/dev/reset-pathao', { method: 'POST', headers: { authorization: 'Bearer wrong' } })).status, 401);
  assert.equal((await anyone.call('/api/cron/sync-pathao-locations', { headers: { authorization: `Bearer ${CRON_SECRET}x` } })).status, 401);
  if (CRON_SECRET) {
    const ok = await anyone.call('/api/dev/reset-pathao', { method: 'POST', headers: { authorization: `Bearer ${CRON_SECRET}` } });
    assert.equal(ok.status, 200);
  }
});

test('SEC-15: the demo /api/hello route is gone', async () => {
  assert.equal((await browser().call('/api/hello')).status, 404);
});
