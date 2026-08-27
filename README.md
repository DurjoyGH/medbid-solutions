# 64/4 Ateliers

**The Essence of Purposeful Design**

A full-stack e-commerce platform for a Dhaka-based men's ready-to-wear fashion brand. Built with Next.js (Pages Router), MongoDB, and Tailwind CSS, the application delivers a premium storefront experience with a comprehensive admin dashboard for catalog, order, and content management.

---

## 🌐 Live Demo

| Environment | URL |
|---|---|
| **Production** | [64by4ateliers.com](https://64by4ateliers.com/) |
| **Preview** | [Vercel Preview](https://64-4-ateliers-prodcution.vercel.app/) |

---

## 📑 Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Application Workflow](#application-workflow)
- [Authentication & Authorization](#authentication--authorization)
- [Database](#database)
- [API Reference](#api-reference)
- [Deployment](#deployment)
- [Third-party Services](#third-party-services)
- [SEO](#seo)
- [Contributing](#contributing)
- [Author](#author)

---

## ✨ Features

### Public Storefront

- Hero video section with admin-configurable poster image
- Dynamic product catalog with category and collection filtering
- Fuzzy product search powered by Fuse.js
- Product detail pages with image gallery, size/color selection, and reviews
- Shopping bag (cart) with persistent server-side storage
- Wishlist functionality for authenticated users
- Coupon/discount code application at checkout
- Cash on Delivery ordering with Pathao courier integration
- Order tracking and history in user account
- Dynamic size guide pages managed via admin
- "Read Into 64/4" editorial content pages (Philosophy & Craftsmanship)
- Archive pages for past seasonal collections
- Contact form with message storage
- Dynamic policy pages (Shipping, Returns, Privacy, Terms of Service)
- FAQ section managed via admin

### Admin Dashboard

- Role-based admin panel with collapsible sidebar navigation
- Dashboard overview with revenue, orders, products, and customer stats
- Product management (CRUD, image upload via Cloudinary, bulk CSV upload)
- Category and collection management with drag-to-reorder
- Order management with status updates and email notifications
- Customer management with user listing
- Discount and coupon management with promotion email blasts
- Homepage content editor (hero, Ready-to-Wear, collections, archives, announcement bar)
- Archive management with cover and grid images
- Schedule & status management for product launches
- Size guide editor with dynamic table builder
- Read Into content editor with section-based layout and Cloudinary image uploads
- Policy and FAQ editor
- Admin account management with role assignment and invitation emails
- Analytics dashboard
- Login activity monitoring
- Site settings (general info, shipping costs, maintenance mode)
- Pathao courier integration (send-to-Pathao from order detail)
- Unified confirmation modal for all delete operations

### Authentication & Security

- Email/password authentication with 4-digit email verification
- JWT-based session strategy via NextAuth.js
- Role-based access control (super_admin, editor, order_manager, viewer)
- Middleware-enforced route protection for admin and account pages
- Password hashing with bcrypt (12 salt rounds)
- Login activity logging (IP, browser, OS, device type)
- Auto-login token support for seamless post-verification login

### Email System

- Transactional emails via Nodemailer (Gmail SMTP)
- Order confirmation and status update emails
- Email verification with 4-digit code
- Admin invitation emails with temporary credentials
- Promotional coupon emails to customers
- New arrival notification emails
- Admin alert emails (new orders, new customers, cancellations)
- Contact form reply emails
- Branded HTML email templates

### Performance & SEO

- Server-side rendering via `getServerSideProps`
- Smooth scrolling with Lenis
- Next.js Image optimization with Cloudinary domain whitelisting
- Cloudinary resource preconnect and DNS prefetch
- Dynamic XML sitemap generation
- robots.txt with admin/API route exclusions
- Google Search Console verification
- JSON-LD structured data (Organization schema)
- Open Graph and Twitter Card meta tags on all pages
- Canonical URLs

---

## 🛠 Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 (Pages Router) | React framework with SSR |
| React 19 | UI library |
| Tailwind CSS 4 | Utility-first styling |
| Framer Motion | Animations and transitions |
| Lenis | Smooth scroll experience |
| Embla Carousel | Product image carousels |
| Swiper | Touch-friendly sliders |
| Recharts | Analytics charts |
| Lucide React / React Icons | Icon systems |
| Sonner | Toast notifications |
| React Hook Form | Form handling |
| AOS | Scroll-based animations |

### Backend

| Technology | Purpose |
|---|---|
| Next.js API Routes | RESTful API endpoints |
| Mongoose 8 | MongoDB ODM |
| NextAuth.js 4 | Authentication |
| Nodemailer | Email delivery |
| Formidable | File upload parsing |
| Puppeteer | PDF invoice generation |
| csv-parse | Bulk product CSV import |

### Database

| Technology | Purpose |
|---|---|
| MongoDB | Primary database |
| Mongoose | Schema modeling and queries |

### External Services

| Service | Purpose |
|---|---|
| Cloudinary | Image storage and CDN |
| Pathao Courier API | Shipping and delivery |
| Gmail SMTP | Transactional emails |
| Vercel | Production hosting |

### DevOps

| Technology | Purpose |
|---|---|
| Docker | Containerized deployment |
| Standalone output | Optimized production builds |

---

## 🏗 Architecture

The application follows a monolithic full-stack architecture using Next.js Pages Router. The frontend and backend coexist in a single codebase — React pages handle the UI while API routes serve as the backend.

```mermaid
graph TD
    Client[Browser Client] --> NextJS[Next.js Application]

    subgraph NextJS[Next.js Server]
        Pages[Pages - SSR] --> APIRoutes[API Routes]
        Middleware[Auth Middleware] --> Pages
        Middleware --> APIRoutes
    end

    APIRoutes --> MongoDB[(MongoDB)]
    APIRoutes --> Cloudinary[Cloudinary CDN]
    APIRoutes --> Pathao[Pathao Courier API]
    APIRoutes --> SMTP[Gmail SMTP]

    NextJS --> Vercel[Vercel / Docker Host]
```

**Request Flow:**

1. Incoming requests hit Next.js middleware, which enforces authentication for `/admin/*` and `/account/*` routes
2. Middleware checks JWT tokens and validates role-based permissions before allowing access
3. Pages use `getServerSideProps` to fetch data server-side from MongoDB via Mongoose
4. Client-side interactions call Next.js API routes, which perform CRUD operations against MongoDB
5. File uploads are streamed to Cloudinary; shipping orders are dispatched to Pathao's API

---

## 📁 Folder Structure

```
ateliers/
├── components/
│   ├── admin/          # Admin dashboard layout, shared UI, confirm modal
│   ├── home/           # Homepage sections (Hero, Collections, Archive, ReadInto, etc.)
│   ├── layout/         # Public layout (Navbar, Footer, AnnouncementBar)
│   ├── products/       # Product cards, grids, filters, single product views
│   ├── ui/             # Reusable UI primitives (Input, Loader, Logo, Toaster)
│   ├── account/        # Account dropdown component
│   ├── auth/           # Auth-related components
│   ├── bag/            # Shopping bag components
│   ├── checkout/       # Checkout flow components
│   ├── orders/         # Order display components
│   └── wishlist/       # Wishlist card components
├── constants/          # Brand info, navigation, footer links, product filters
├── data/               # Static data files (account, archive, auth, bag, etc.)
├── hooks/              # Custom React hooks (useAuthForm, useConfirm, useFilters, etc.)
├── lib/
│   ├── cloudinary.js   # Cloudinary upload/delete helpers
│   ├── mongodb.js      # Mongoose connection with caching
│   ├── pathao.js       # Pathao courier API client with token management
│   └── email/          # Email templates, mailer config, transactional email functions
├── models/             # Mongoose schemas (User, Product, Order, Cart, etc.)
├── pages/
│   ├── admin/          # Admin dashboard pages (17 modules)
│   ├── api/            # API routes organized by domain
│   ├── account/        # User account pages (orders, wishlist, settings, addresses)
│   ├── auth/           # Login, signup, email verification
│   ├── shop/           # Product listing with filters
│   ├── products/       # Product detail pages
│   ├── read-into/      # Editorial content pages
│   ├── archive/        # Past collection archives
│   └── ...             # Static pages (contact, FAQs, policies, sitemap)
├── public/             # Static assets (images, favicon, robots.txt)
├── scripts/            # Database seed script (seedAdmin.js)
├── styles/             # Global CSS and component-specific stylesheets
├── utils/              # Utility functions (email typo checker, color hex resolver)
├── Dockerfile          # Multi-stage Docker build
└── middleware.js        # NextAuth route protection with RBAC
```

---

## 🚀 Installation

### Prerequisites

- **Node.js** >= 20
- **MongoDB** instance (local or Atlas)
- **Cloudinary** account
- **Gmail** account with App Password enabled

### Setup

```bash
# Clone the repository
git clone git@github.com:Naved143/64-4-ATELIERS.git
cd 64-4-ATELIERS/ateliers

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials (see Environment Variables section)

# Seed the initial admin account
node scripts/seedAdmin.js

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`.

### Production Build

```bash
npm run build
npm run start
```

---

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `NEXTAUTH_URL` | Application base URL (e.g., `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | Secret key for JWT signing |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `EMAIL_USER` | Gmail address for sending emails |
| `EMAIL_PASSWORD` | Gmail App Password |
| `PATHAO_BASE_URL` | Pathao API base URL |
| `PATHAO_CLIENT_ID` | Pathao OAuth client ID |
| `PATHAO_CLIENT_SECRET` | Pathao OAuth client secret |
| `PATHAO_USERNAME` | Pathao account username |
| `PATHAO_PASSWORD` | Pathao account password |
| `PATHAO_STORE_ID` | Pathao store identifier |
| `PATHAO_WEBHOOK_SECRET` | Pathao webhook verification secret |

---

## 📜 Available Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `npm run dev` | Start Next.js development server with hot reload |
| `build` | `npm run build` | Create optimized production build (standalone output) |
| `start` | `npm run start` | Start production server from build output |

**Utility script:**

```bash
node scripts/seedAdmin.js   # Create initial super_admin user
```

---

## 🔄 Application Workflow

```
Registration → Email Verification (4-digit code) → Login
    ↓
Browse Shop → Filter by Category/Collection → View Product
    ↓
Select Size/Color → Add to Bag → Apply Coupon (optional)
    ↓
Checkout (address, shipping via Pathao pricing) → Place Order (COD)
    ↓
Order Confirmation Email → Track Order in Account Dashboard
```

**Admin workflow:**

```
Login → Dashboard Overview → Manage Products/Orders/Content
    ↓
Create Products (manual or bulk CSV) → Assign Categories/Collections
    ↓
Process Orders → Update Status → Send to Pathao → Customer Email Notifications
    ↓
Manage Homepage Content, Policies, Size Guides, Archives, Editorial Pages
```

---

## 🔒 Authentication & Authorization

### Authentication

- **Provider:** Credentials-based (email + password) via NextAuth.js
- **Session Strategy:** JWT (stateless, no server-side session store)
- **Password Security:** bcrypt hashing with 12 salt rounds
- **Email Verification:** 4-digit code sent via email, expires after 5 minutes
- **Auto-login:** One-time token generated after email verification for seamless login

### Authorization (RBAC)

Route protection is enforced at two levels:

1. **Middleware** (`middleware.js`): Intercepts all `/admin/*` and `/account/*` requests. Validates JWT tokens and checks role-based permissions before allowing access.

2. **Admin Layout**: Filters sidebar navigation items based on the user's `subRole`.

| Role | Permissions |
|---|---|
| `super_admin` | Full access to all admin modules |
| `editor` | Analytics, Categories, Products, Homepage, Policies, Size Guides, Read Into |
| `order_manager` | Analytics, Orders, Customers, Schedule |
| `viewer` | Analytics only |

Regular users (`role: "user"`) can access `/account/*` routes but are blocked from `/admin/*`.

---

## 🗄 Database

**Database:** MongoDB via Mongoose ODM

### Core Entities (20 Models)

| Model | Purpose |
|---|---|
| `User` | Customers and admin accounts with addresses, notifications, verification |
| `Product` | Product catalog with sizes, colors, images, pricing, status |
| `Category` | Product categories with ordering |
| `Collection` | Seasonal collections linked to categories |
| `Order` | Orders with line items, shipping address, Pathao tracking, status |
| `Cart` | Server-side shopping cart per user |
| `Wishlist` | User wishlist (product references) |
| `Review` | Product reviews with ratings |
| `Coupon` | Discount codes (percentage or fixed, with limits and expiry) |
| `Archive` | Past seasonal collections with cover/grid images |
| `Schedule` | Product launch scheduling with status management |
| `Homepage` | CMS data for homepage sections |
| `ReadInto` | Editorial content (Philosophy, Craftsmanship) with sections |
| `Policy` | Dynamic policy pages (shipping, returns, privacy, terms) |
| `Faq` | Frequently asked questions |
| `SizeGuide` | Size charts with dynamic table structure |
| `Settings` | Site-wide settings (general info, shipping costs, maintenance) |
| `Message` | Contact form submissions with admin reply tracking |
| `LoginActivity` | Admin login audit log |
| `PathaoToken` | Cached Pathao API OAuth tokens |

### Key Relationships

- `Product` → belongs to `Category`, optionally belongs to `Collection`
- `Order` → belongs to `User`, contains embedded `OrderItem` subdocuments referencing `Product`
- `Cart` / `Wishlist` → belongs to `User`, references `Product`
- `Review` → belongs to `Product` and `User`
- `Archive` → references `Collection`
- `Schedule` → references `Category`, `Collection`, and `Product`

---

## 📡 API Reference

### Public API Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | List products with filtering and pagination |
| GET | `/api/products/[slug]` | Get single product by slug |
| GET | `/api/search` | Fuzzy search products |
| GET/POST | `/api/cart` | Get or update user cart |
| GET/POST/DELETE | `/api/wishlist` | Manage wishlist |
| POST | `/api/orders` | Place a new order |
| GET | `/api/orders/[id]` | Get order details |
| POST | `/api/contact` | Submit contact form |
| GET | `/api/faqs` | List FAQs |
| GET | `/api/policies` | List policies |
| GET | `/api/size-guides` | Public size guide data |
| GET | `/api/settings` | Public site settings |
| GET | `/api/read-into` | List editorial content |
| GET | `/api/read-into/[slug]` | Get single editorial page |
| GET | `/api/nav/menu` | Dynamic navigation menu |
| GET | `/api/delivery/cities` | Pathao cities |
| GET | `/api/delivery/zones` | Pathao zones by city |
| GET | `/api/delivery/areas` | Pathao areas by zone |
| GET | `/api/delivery/price` | Pathao shipping price calculation |
| POST | `/api/coupons` | Validate and apply coupon |

### Auth API Routes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/[...nextauth]` | NextAuth sign-in/sign-out |
| POST | `/api/auth/verify` | Verify email with 4-digit code |
| POST | `/api/auth/resend-code` | Resend verification code |
| POST | `/api/users` | Register new user |
| PUT | `/api/users/profile` | Update user profile |

### Admin API Routes

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/dashboard` | Dashboard stats and summaries |
| GET/PUT | `/api/admin/homepage` | Homepage content management |
| CRUD | `/api/admin/products` | Product management |
| CRUD | `/api/admin/categories` | Category management |
| PUT | `/api/admin/categories/reorder` | Reorder categories |
| CRUD | `/api/admin/collections` | Collection management |
| PUT | `/api/admin/collections/reorder` | Reorder collections |
| CRUD | `/api/admin/orders` | Order management |
| CRUD | `/api/admin/archive` | Archive management |
| CRUD | `/api/admin/schedule` | Schedule management |
| CRUD | `/api/admin/coupons` | Coupon management |
| CRUD | `/api/admin/accounts` | Admin account management |
| CRUD | `/api/admin/size-guides` | Size guide management |
| CRUD | `/api/admin/policies` | Policy management |
| CRUD | `/api/admin/faqs` | FAQ management |
| CRUD | `/api/admin/read-into` | Editorial content management |
| GET | `/api/admin/customers` | Customer listing |
| GET/POST | `/api/admin/messages` | Contact message management |
| POST | `/api/admin/messages/[id]/reply` | Reply to contact message |
| GET/PUT | `/api/admin/settings` | Site settings |
| GET | `/api/admin/analytics` | Analytics data |
| GET | `/api/admin/activity` | Login activity logs |
| POST | `/api/admin/upload` | Cloudinary image upload |
| POST | `/api/admin/promote` | Send promotion emails |
| POST | `/api/webhooks/pathao` | Pathao delivery status webhook |

---

## 🚢 Deployment

### Vercel (Primary)

The application is deployed on Vercel with the `standalone` output mode configured in `next.config.mjs`. Push to the `main` branch triggers automatic deployment.

### Docker

A multi-stage Dockerfile is included for containerized deployment:

```dockerfile
# Stage 1: Install dependencies
FROM node:20-alpine AS deps

# Stage 2: Build the application
FROM node:20-alpine AS builder

# Stage 3: Production runner (standalone output)
FROM node:20-alpine AS runner
EXPOSE 3000
CMD ["node", "server.js"]
```

Build and run:

```bash
docker build -t 64-4-ateliers .
docker run -p 3000:3000 --env-file .env 64-4-ateliers
```

---

## 🔗 Third-party Services

| Service | Usage |
|---|---|
| **Cloudinary** | Product and content image uploads, storage, and CDN delivery |
| **Pathao Courier** | Shipping fee calculation, order dispatch, delivery tracking, webhook status updates |
| **Gmail SMTP** | All transactional and promotional email delivery via Nodemailer |
| **Vercel** | Production hosting with automatic deployments |
| **Google Search Console** | Search indexing verification (`googleca11664bcb13e849.html`) |

---

## 🧩 Challenges & Solutions

### iOS Fullscreen Video Bug
**Problem:** Custom fullscreen button didn't work on iPhones. Apple restricts the Fullscreen API to prevent ad-trapping — only the `<video>` element itself can go fullscreen on iOS, not a custom container.
**Solution:** Added an iPhone-specific fallback that detects iOS and calls Apple's native `webkitEnterFullscreen()` on the video element when the standard fullscreen API is blocked.

### Git Merge Conflicts (`read-into` module)
**Problem:** Merging `main` into `dev` caused conflicts in `pages/read-into` — one branch had updated SEO/layout, the other had rewritten the section to fetch from the database and deleted the old static mock files.
**Solution:** Manually merged the dynamic data-fetching logic with the updated SEO wrappers, then removed the leftover static files so all routing went through the dynamic `[slug].js` page.

### Push Rejected on Production Deploy
**Problem:** `git push origin main` was rejected because a PR had already been merged directly on GitHub, so local `main` was missing that commit.
**Solution:** Ran `git pull origin main` for a clean fast-forward merge, then pushed to the separate production remote (`git push production main`).

### Dockploy Build Failures
**Problem:** Docker builds kept failing on the hosting platform.
**Solution:** Added `output: 'standalone'` to `next.config.mjs`, which fixed the build immediately.

### Dynamic Color System
**Problem:** Client needed to add custom, fancy color names (e.g. "Midnight Blue") that still render correctly as real colors on the storefront.
**Solution:** Used `color-name-list` (a large name-to-HEX color database) with `fuse.js` for fuzzy search in the admin panel. Only the color name is stored in the database; a small `getHex.js` utility resolves it back to a HEX code on the frontend, with a gray fallback if no match is found.

### Multi-Tier Admin Permissions
**Problem:** Different staff members (editors, order managers, viewers) needed access to only specific parts of the admin dashboard, not the whole system.
**Solution:** Split user roles into `role` (user/admin) and `subRole` (super_admin, editor, order_manager, viewer), injected into the JWT session. Enforced at the middleware level for every `/admin/*` request, and mirrored in the sidebar UI so restricted pages are hidden entirely.

### Pathao Courier Integration (Sandbox → Production)
**Problem:** Multiple issues surfaced while connecting real courier delivery — vague error messages during store setup, a missing `area_id` field, cascading city/zone/area selection needed on checkout, and a webhook that failed its verification handshake.
**Solution:** Improved error logging in the API client to reveal exact validation failures, built lookup routes to fetch valid city/zone/area IDs, added cascading dropdowns with live shipping-fee calculation on checkout, and updated the webhook handler to properly respond to Pathao's one-time verification request as well as ongoing delivery status updates.

### Production Bugs After Going Live
**Problem:** After switching to the real Pathao account, city/zone data stopped loading. The API returned a plain "404 page not found."
**Solution:** Traced it to a trailing slash in the `PATHAO_BASE_URL` environment variable on the hosting platform, which created a double-slash in the request URL that Pathao's server treated as an invalid route. Fixed by removing the trailing slash and adding defensive slash-stripping in code so it can't happen again.

---

## 👤 Author

**PineForgeLabs**

- Website: [pineforgelabs.com](https://www.pineforgelabs.com/)
---

<p align="center">
  <sub>Built with precision by PineForgeLabs — Forging the Future of Software.</sub>
</p>
