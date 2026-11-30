# MedBid Solutions

An online store with a customer-facing shop and an admin panel, built with Next.js and MongoDB.

Website: [medbidsolutions.com](https://medbidsolutions.com)

## Features

### Shop

- Product catalogue with categories, brands, filters and search
- Product pages with image gallery, sizes, colours, size guide and reviews (anyone reads, signed-in customers write)
- Shopping bag for guests and signed-in customers, plus a wishlist
- Checkout with coupons, tax and free-shipping rules, paid by Cash on Delivery
- Order history, order tracking and invoices that can be saved as PDF
- Email and password sign-up with a verification code; optional Google and Facebook sign-in
- Customer email preferences and one-click unsubscribe
- Subscribe box for new arrivals and offers, confirmed by email
- Articles ("Read Into"), FAQs, policy pages and a contact form

### Admin panel (`/admin`)

- Dashboard and analytics
- Products (with auto-saved drafts), CSV bulk import, categories, brands and size guide templates
- Orders, returns, customers and coupons
- Homepage content, articles, policies, FAQs and contact enquiries
- Email subscribers and announcements, with what was sent, failed or not yet sent
- Admin accounts with role-based permissions
- Store settings, email alerts and maintenance banner
- Audit log and sign-in history

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (Pages Router), React 19 |
| Styling | Tailwind CSS 4 |
| Database | MongoDB with Mongoose |
| Authentication | NextAuth.js |
| Email | Nodemailer |
| Images | Cloudinary |
| Courier | Pathao |

## Getting started

### Requirements

- Node.js 22.12 or newer
- MongoDB running as a **replica set** (MongoDB Atlas is one). Checkout uses transactions and fails on a standalone server.
- A Cloudinary account for image uploads
- An email account that can send over SMTP (for Gmail, use an App Password)

### Setup

```bash
git clone <repository-url>
cd <repository-folder>
npm install
cp .env.example .env
```

Fill in `.env`. The example file does not list every variable, so add the others you need from [Environment variables](#environment-variables). Then create the first admin account:

```bash
npm run create-admin
```

It asks for an email and a password, and also sets up the permissions and built-in roles. Running it again can add another Super Admin, or reset the password of an existing admin. It works on the database named by `MONGODB_URI`.

Start the development server:

```bash
npm run dev
```

The shop is at `http://localhost:3000`. Sign in at `/auth/login`; admins are taken to `/admin`.

### Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run create-admin` | Create a Super Admin, or reset an admin's password |
| `npm run seed-content` | Add the starting text of the information pages to a new database |
| `node scripts/pathao-doctor.mjs` | Check the Pathao connection |

## Environment variables

| Variable | Needed for |
| --- | --- |
| `MONGODB_URI` | Database connection (required) |
| `NEXTAUTH_URL` | Site address, without a trailing slash. Use the public `https` address in production (required) |
| `NEXTAUTH_SECRET` | Signing sessions and email links (required) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image uploads |
| `EMAIL_USER`, `EMAIL_PASSWORD` | Sending email |
| `SMTP_HOST`, `SMTP_PORT` | An SMTP server other than Gmail; needed on hosts that block outside mail servers |
| `EMAIL_FROM`, `EMAIL_REPLY_TO` | Optional sender and reply addresses |
| `NEXT_PUBLIC_SITE_URL` | Optional address used in email links; defaults to `NEXTAUTH_URL` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` | Facebook sign-in |
| `PATHAO_BASE_URL`, `PATHAO_CLIENT_ID`, `PATHAO_CLIENT_SECRET`, `PATHAO_USERNAME`, `PATHAO_PASSWORD`, `PATHAO_STORE_ID` | Pathao courier |
| `PATHAO_WEBHOOK_SECRET` | Your own secret that Pathao sends with each delivery update |
| `PATHAO_WEBHOOK_INTEGRATION_SECRET` | The value Pathao asks to get back when the webhook address is added |
| `CRON_SECRET` | Protecting the scheduled and maintenance endpoints |

Never commit `.env`.

## Project structure

```
components/   React components (admin, shop, layout, UI)
constants/    Brand details, navigation, footer links
data/         Static content and form defaults
hooks/        Custom React hooks
lib/          Server and shared logic (auth, email, products, orders, settings)
models/       Mongoose schemas
pages/        Pages and API routes (pages/api)
public/       Static files
scripts/      Setup and diagnostic scripts
styles/       Global styles and theme colours
utils/        Small helpers
middleware.js Protects /admin and /account pages
```

## Roles and permissions

Each admin has one role, and a role is a list of permissions named after the admin pages. The permission is checked both when a page opens and on every admin API request. Admins can only grant access they have themselves.

| Built-in role | Access |
| --- | --- |
| Super Admin | Everything |
| Editor | Dashboard, analytics, products, categories, brands, size guides, homepage, articles, policies, contact enquiries |
| Order Manager | Dashboard, analytics, orders, returns, customers |
| Viewer | Dashboard and analytics, with customer details hidden |

Custom roles can be created in **Admin Accounts & Roles**. New admins receive an email link to set their own password.

## Deployment

Run `npm run build`, then `npm run start`, with the environment variables set. The build reads from the database, so `MONGODB_URI` must be available while building.

### cPanel over SSH

| Command | Purpose |
| --- | --- |
| `npm run deploy -- check` | Test the connection; changes nothing |
| `npm run deploy` | Build, upload, restart and check the live site |
| `npm run deploy -- rollback` | Put the previous version back |

The server settings are in `.env.deploy`, which is not committed: `DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`, `DEPLOY_PATH` (app folder), `DEPLOY_NODE_ENV` (the app's `nodevenv` folder), `DEPLOY_SITE` and, optionally, `DEPLOY_KEY` (default `~/.ssh/medbid_deploy`). The server keeps its own `.env`.

`next.config.mjs` produces `standalone` output and a `Dockerfile` is included, but the Docker build has not been verified.

## Current limitations

- Cash on Delivery is the only payment method.
- Courier delivery charges are flat rates (inside and outside Dhaka), not live Pathao prices.
- Sending an order to Pathao from the admin panel is switched off.
- Online return requests are not finished; the customer form does not submit anything.
