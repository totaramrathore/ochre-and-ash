# Ochre & Ash — Fine Art Gallery Platform

A full-stack web application for an independent art gallery: a public site
(gallery, artists, collections, commissions, art journal, enquiries) backed by a
REST API, a relational database, and an authenticated admin area where staff
manage all of it without touching code.

It started life as an interior-design studio site (built for a Web Engineering
course from the Blockskit Interior Design theme's visual language) and was
transformed into an art business. The design system, architecture, auth and
tooling were kept; the domain, data model, API and content were rebuilt. See
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md#domain-transformation-interior-design--art-gallery)
for the concept-by-concept mapping.

---

## 1. Project overview

**Ochre & Ash** is a fictional Providence gallery representing independent
painters, photographers, sculptors and illustrators. Visitors browse original
work, read about the artists, explore collections, learn about commissions, read
the journal, and send an enquiry, optionally pre-filled from an artwork page.
Staff (ADMIN / EDITOR) log in to manage artworks, artists, collections,
commissions, articles, testimonials and incoming enquiries.

## 2. Features

**Public site**
- **Gallery**: filter by category and availability, search title/medium/summary,
  server-side pagination. Cards show artist, medium, year, price, and an
  Available / Sold / Not for sale badge.
- **Artwork detail**: image-first layout with thumbnail gallery, medium, style,
  dimensions, year, collection, price, availability, more work by the same
  artist, and an "Enquire about this piece" button that pre-fills the enquiry
  form (hidden for sold work).
- **Artists** (profile, statement, their work), **Collections** (series and their
  artworks), **Commissions & services**, **Art journal** (categories, search,
  pagination, related articles), **About**, **404**.
- **Enquiry form**: validated on client and server, honeypot, rate-limited,
  persisted, with idle / submitting / success / error states.
- Loading, empty and error states on every data-driven view.
- **SEO**: per-page title, description, Open Graph tags, canonical URL; JSON-LD
  (`VisualArtwork`, `Person`, `Article`); `/sitemap.xml` generated from
  published content only; `robots.txt`.

**Admin** (`/admin`, login required)
- Dashboard counts. Full create / edit / delete for artworks (with additional
  images), artists, collections, commissions & services, journal articles and
  testimonials. Enquiry inbox with a New → Read → Archived workflow.
- **Image upload** on every image field (artwork cover and gallery, artist
  portrait, collection cover, article cover), or paste a URL instead.
- **Hero backgrounds** (`/admin/hero-media`): add two or more images or short
  video clips to any page's hero/header and they rotate automatically with a
  crossfade. One slide gives a static background; none leaves the page's
  plain default untouched. The same screen also manages the homepage's two
  "Our philosophy" panel images (`home_intro`) — those are static (no
  rotation), using the first two slides set for that key.
- Role rules enforced on the **server**: EDITORs create and edit; only ADMIN can
  delete (and EDITORs edit only their own articles).

## 2a. Online shop: accounts, cart, checkout, orders

Ochre & Ash is now a working art-commerce site on top of the gallery. Payment is
**cash on delivery** (no payment gateway).

- **Customer accounts**: `/register`, `/login`, sign out. Passwords are bcrypt-hashed
  (12 rounds); sessions are JWTs. Registration always creates a `CUSTOMER`; staff roles
  can never be self-assigned.
- **Cart** (`/cart`, login required): stored in the database per customer. Add from an
  artwork page, change quantity (when stock > 1), remove items. Availability is re-checked
  on every read, so sold or withdrawn work is flagged and blocks checkout.
- **Checkout** (`/checkout`): delivery details, order summary, **server-side pricing** (the
  client never sends prices), then an order confirmation page.
- **Orders**: header + line items are saved with customer details and price snapshots.
  Customers see history at `/account/orders`, and can cancel while `PENDING`.
- **Inventory**: artworks have a `stock` count (originals = 1). Checkout decrements it inside
  a database transaction with a guarded update, so two buyers can't both get the last piece;
  stock 0 flips the artwork to `SOLD`. Cancelling an order puts stock back and re-lists it.
- **Admin orders** (`/admin/orders`, ADMIN only): search, filter by status, view customer and
  delivery details, move orders through `PENDING → CONFIRMED → SHIPPED → DELIVERED` (or
  `CANCELLED`), delete finished/cancelled orders. The dashboard shows order counts and value.
  The artwork form has a new **Stock** field; stock and availability are kept consistent.

Demo accounts (also in the packaged database):

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@ochreandash.gallery | [REDACTED] |
| Editor | editor@ochreandash.gallery | [REDACTED] |
| Customer | customer@ochreandash.gallery | [REDACTED] |

**Change these before real use.**

## 3. Architecture

```
ochre-and-ash-gallery/
├── client/    React 19 + Vite + Tailwind CSS v4 single-page app
├── server/    Node.js + Express REST API
├── docs/      ARCHITECTURE.md · API.md · DESIGN_SYSTEM.md
└── README.md
```

The SPA talks to the API only over `fetch`/JSON. The API is stateless (JWT
bearer tokens, no server sessions). All database access lives in controllers via
Drizzle's parameterised query builder. Every write route passes through
`requireAuth`, `requireRole` and a Zod validator before its controller runs.
Details, request lifecycle and folder-by-folder breakdown:
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## 4. Technology stack

| Layer | Choice |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS v4, lucide-react |
| Server state | TanStack React Query |
| Backend | Node.js, Express 4 |
| Validation | Zod |
| Database | SQLite via Drizzle ORM (`better-sqlite3`), portable to PostgreSQL |
| Auth | jsonwebtoken + bcryptjs (12 rounds) |
| Uploads | multer |
| Tests | Vitest, Supertest, Testing Library |

**Why Drizzle + SQLite instead of Prisma + PostgreSQL?** Prisma needs to
download a native engine from a host the build environment blocks, so the app
couldn't run there. The schema is plain relational (foreign keys, indexes, no
JSON blobs for structured data), so moving to PostgreSQL means swapping the
driver (`drizzle-orm/node-postgres`, `pg`, the `drizzle-kit` dialect),
pointing `DATABASE_URL` at Postgres and regenerating migrations, with no
controller or route changes.

## 5. Prerequisites

- **Node.js 20.19+ or 22.12+** and npm. Both are supported. The frontend
  test toolchain was chosen so `npm test` also runs on Node 20 (verified on
  20.20.2 and 22).
- Nothing else. SQLite is a local file.

## 6. Installation

```bash
cd ochre-and-ash-gallery
cd server && npm install
cd ../client && npm install
```

> **Every new copy of the project needs its own `npm install`** (in both
> folders) and its own `server/.env`. `node_modules` and `.env` are never part
> of the zip or git.
>
> **Keep the `package-lock.json` files.** Installing from them (`npm ci` or
> `npm install`) works. Deleting `client/package-lock.json` and resolving from
> scratch hits an npm 10.x resolver crash with the pinned vitest version.

## 7. Environment variables

`server/.env` (copy from `server/.env.example`):

| Variable | Purpose |
|---|---|
| `NODE_ENV` | `development` / `test` / `production` |
| `PORT` | API port (default 5000) |
| `DATABASE_URL` | `file:./dev.db` for SQLite, or a Postgres URL after porting |
| `JWT_SECRET` | **Required.** Long random string; ≥32 chars enforced in production. Generate: `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Frontend origin, used for CORS |
| `SITE_URL` | Public origin used for absolute URLs in `/sitemap.xml` (defaults to `CLIENT_URL`) |

The client needs no environment variables: it always calls same-origin `/api`.

## 8. Database setup

```bash
cd server
cp .env.example .env      # then set JWT_SECRET
npm run db:migrate        # apply SQL migrations
npm run seed              # demo content + two staff accounts (safe to re-run)
```

> **Upgrading from the interior-design version?** Delete the old database
> first (`rm server/dev.db*`) and re-run migrate and seed. The schema changed
> completely, so the old file can't be migrated, and the old uploads folder
> contents are unrelated to the new data.

Seeded accounts (demo only; change or remove before any real deployment):

| Role | Email | Password |
|---|---|---|
| ADMIN | `admin@ochreandash.gallery` | `[REDACTED]` |
| EDITOR | `editor@ochreandash.gallery` | `[REDACTED]` |

Seed data: 5 artists, 10 artworks across 5 categories, 3 collections, 6
commissions & services, 4 journal articles, 4 testimonials. Artwork images are
generated colour-gradient placeholders (see §17), not real photographs.

## 9. Running locally

```bash
# Terminal 1: API on :5000
cd server && npm run dev

# Terminal 2: site on :5173 (proxies /api, /uploads, /sitemap.xml to :5000)
cd client && npm run dev
```

Public site: <http://localhost:5173> · Admin: <http://localhost:5173/login>

## 10. Running tests

```bash
cd server && npm test     # 44 tests
cd client && npm test     # 51 tests
cd server && npm run lint
cd client && npm run lint
```

Backend tests use an isolated SQLite file (`server/test.db`, created and
deleted per run). Coverage: authentication and password rules, authorization
(anonymous / EDITOR / ADMIN), validation, artwork / artist / collection CRUD,
slug collision handling, foreign-key handling, upload security (type, size,
filename, auth), enquiry submission and honeypot, sitemap (drafts excluded),
plus two integration flows:

- admin login → dashboard → create artwork → appears in public list, featured
  filter, search, detail and artist page → unpublish → hidden publicly;
- visitor enquiry → persisted → visible in the admin inbox → status change →
  dashboard count.

Frontend tests cover artwork cards, gallery filters, gallery loading / empty /
error / data states, artwork detail (facts, artist link, pre-filled enquiry
link, thumbnail switching, sold state, 404), the enquiry form (validation
errors, rate limit, prefill, payload), the header and mobile menu, pagination,
the image-upload field, and the SEO hook.

## 11. Production build

```bash
cd client && npm run build      # static site in client/dist
cd server && npm start
```

## 12. Deployment

Production topology used for the exam submission:

```
Browser ──► Vercel (React build, client/)
              │  rewrites /api, /uploads, /sitemap.xml, /robots.txt
              ▼
            Backend container (server/Dockerfile) on Render or Fly.io
              └─ persistent volume /data  →  ochre_ash.db (SQLite) + uploads/
```

**Database choice: SQLite on a persistent volume.** One small single-instance site, a single
file that is trivial to back up and export, no extra service to run, and it is what the
code already uses. It needs a host with a *persistent disk* (free tiers without one lose data
on restart). Move to PostgreSQL if you need more than one API instance.

### Backend (Render, using the included `render.yaml`)
1. Render dashboard → **New → Blueprint** → select this GitHub repo → apply.
   (Requires a paid instance because of the persistent disk.)
2. When prompted set `CLIENT_URL` and `SITE_URL` to your Vercel URL (you can fill these in
   after step 1 of the frontend and redeploy). `JWT_SECRET` is generated for you.
3. On first boot `npm run start:prod` copies `server/database/ochre_ash.db` and
   `server/seed-uploads/` onto the disk (never overwriting existing data), then runs migrations.
4. Check `https://<service>.onrender.com/api/health`.

Fly.io alternative: see the commands at the top of `server/fly.toml`.

### Frontend (Vercel)
1. In `client/vercel.json` replace **both** `BACKEND_HOST` placeholders (4 occurrences) with the backend host,
   e.g. `ochre-ash-api.onrender.com` (no `https://`, no trailing slash). Commit and push.
2. Vercel → **Add New Project** → import the repo → **Root Directory: `client`** → Deploy.
   No environment variables are needed: the browser only talks to its own origin and Vercel
   forwards `/api` and `/uploads` to the backend, so there are no CORS or mixed-origin issues.
3. Set the backend's `CLIENT_URL`/`SITE_URL` to the final Vercel URL.

(Optional: set `VITE_API_URL` at build time to call a separately hosted API directly; then
`CLIENT_URL` must list the site origin, and image paths stored as `/uploads/...` still need the rewrite.)

### Database export
`server/database/ochre_ash.db` is the SQLite file; `server/database/ochre_ash.sql` is the full
schema + data export (`sqlite3 new.db < ochre_ash.sql` to restore). To export the live
database from a running host: `sqlite3 /data/ochre_ash.db .dump > backup.sql`.

### Generic notes

Two deployable pieces:

1. **API** (`server/`): run under Node 20+ with `NODE_ENV=production`, a strong
   `JWT_SECRET`, `CLIENT_URL` and `SITE_URL` set to the public origin. Run
   `npm run db:migrate` on deploy. Seeded demo accounts should not exist in
   production. Create your own admin (see §14).
2. **Client** (`client/dist`): any static host or CDN. The host must forward
   **`/api`, `/uploads`, `/sitemap.xml` and `/robots.txt`** to the API (same-origin reverse
   proxy is simplest and avoids CORS), and fall back to `index.html` for all
   other paths (client-side routing).

`/robots.txt` is generated by the API from `SITE_URL`, so its `Sitemap:` line is
always absolute — just set `SITE_URL`. Move `server/uploads/` to object storage before running more than one
instance.

## 13. API overview

Full reference: [`docs/API.md`](docs/API.md). One envelope everywhere:

```json
{ "success": true, "data": {}, "meta": { "page": 1, "totalPages": 3 } }
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [] } }
```

| Resource | Public | Staff (ADMIN/EDITOR) | Admin only |
|---|---|---|---|
| `/api/artworks` | list (filters, pagination), detail | create, update | delete |
| `/api/artists` | list, detail with their artworks | create, update | delete |
| `/api/collections` | list, detail with artworks | create, update | delete |
| `/api/offerings` | list, detail | create, update | delete |
| `/api/blog` | list, detail | create, update, delete (own) | delete any |
| `/api/categories` | list | create | delete |
| `/api/testimonials` | published | create, update | delete |
| `/api/contact` | submit (rate-limited) | list, set status | delete |
| `/api/hero-media` | list active slides for a page | create, update (reorder/toggle) | delete |
| `/api/uploads`, `/api/uploads/media` | | upload image (/media also accepts video) | |
| `/api/admin/stats` | | dashboard counts | |
| `/sitemap.xml` | XML sitemap | | |

## 14. Authentication

Login returns a signed JWT (default 7 days), sent as
`Authorization: Bearer <token>`. Passwords are bcrypt-hashed and never returned
by any endpoint. Login errors are identical for "unknown email" and "wrong
password". The client keeps the token in `localStorage` and re-verifies it via
`/api/auth/me` on load.

There is no self-service registration or user-management screen. To create a
real admin in production, insert a user with a bcrypt hash (12 rounds) of your
chosen password using a one-off script, then remove the seeded demo accounts.

## 15. Security

- **Passwords**: bcrypt, 12 rounds. **Tokens**: HS256 JWT signed with an
  environment secret that is never committed.
- **Authorization**: enforced server-side on every write route, independent of
  what the UI shows. Unpublished content is visible only to callers with a valid
  staff token.
- **Validation**: Zod on every body, query and param. This is the real
  boundary; client-side validation is UX only.
- **Rate limits**: login 10 / 15 min / IP; enquiries 5 / hour / IP; API-wide
  300 / 15 min / IP. Enquiry honeypot for bots.
- **Injection**: all queries go through Drizzle's parameterised builder. React
  escapes rendered content, and no `dangerouslySetInnerHTML` is used.
- **Uploads**: staff only; JPEG/PNG/WebP allow-list; 5 MB cap; server-generated
  UUID filenames (client filename ignored); tests confirm HTML and executable
  content types are rejected.
- **Errors**: unexpected errors return a generic message; stack traces, SQL and
  driver details are logged server-side only. Foreign-key and unique violations
  map to clean 409s.
- **Headers/CORS**: `helmet` defaults; CORS restricted to `CLIENT_URL`.
- **CSRF**: not applicable, since auth is a bearer header, not an ambient cookie.
  It would need adding if cookie auth were ever introduced.
- **Secrets**: `.env` is git-ignored; `.env.example` has placeholders only.

## 16. Project structure

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the annotated tree.

## 17. Artwork domain model

```
users ─< blog_posts >─ categories (type: ARTWORK | BLOG) >─┐
                                                           │
artists ─< artworks >─ categories                           │
              │  └──── collections                          │
              └─< artwork_images                            │
offerings · testimonials · contact_submissions · site_settings
```

- `artworks` require an `artist` (`RESTRICT`); `category` and `collection` are
  optional (`SET NULL`); `artwork_images` cascade on delete.
- `availability` is `AVAILABLE | SOLD | NOT_FOR_SALE`; `price` is nullable
  (null = price on enquiry). Medium and style are text columns.
- Indexes cover each foreign key and each list/filter path (published +
  featured, published + order, availability, status + created).

**Design reference and imagery.** The visual language (palette, type, card and
button shapes) comes from the supplied Blockskit Interior Design theme (GPLv3);
none of its PHP/WordPress code was used. Its bundled stock photographs have no
documented redistribution licence, and photos of rooms and furniture don't make
sense as "artwork" in any case, so they are **not** used. All seed images are
generated gradient placeholders. Upload real photographs of real work through
the admin before publishing.

## 18. Known limitations

Genuine gaps, not hidden TODOs:

- **Visual and responsive QA was not done in a browser.** The build environment
  had no browser. Layouts reuse the responsive Tailwind patterns from the
  earlier design, and everything is covered by tests and live HTTP checks, but
  nobody has looked at the pages on real screens. Please check the gallery grid,
  artwork detail, header (7 nav items at the `lg` breakpoint) and admin tables
  at phone, tablet and desktop widths.
- **Site settings and categories have no admin screens.** The `site_settings`
  table is seeded but not exposed by any endpoint, so the gallery's address,
  phone and email are written into the Footer and Contact page. Categories can
  be created and deleted through the API but are managed by seed data in the UI.
- **No image processing.** Uploads are stored as-is: no resizing, no
  thumbnails, no responsive `srcset`. Images are lazy-loaded, but large
  originals will be served at full size.
- **Uploads are stored on local disk**, fine for one instance and not for a
  scaled deployment. This matters more for hero background **video**: clips
  are served directly from the API process (HTTP range requests do work, so
  seeking is fine) but with no transcoding, compression, or CDN — keep clips
  short and pre-compressed, and move to object storage + a CDN before relying
  on this for a real deployment or a large audience.
- **SQLite, not PostgreSQL** (see §4).
- **Client-rendered SEO.** Titles, descriptions, Open Graph and JSON-LD are set
  by JavaScript. Google renders these, but crawlers and link-preview bots that
  don't execute JavaScript see only the generic tags in `index.html`.
  Pre-rendering would fix that.
- **Payment is cash on delivery only**: there is no payment gateway, shipping
  calculation (delivery is free), tax, or email notification for orders or
  enquiries (they appear in the admin screens). One cart item per artwork;
  carts require an account (no guest checkout).
- **Single API instance.** SQLite on one persistent disk, so the API can't be
  scaled horizontally without moving to PostgreSQL and object storage.
- **No exhibitions entity** and no separate medium/style taxonomy (§ in
  ARCHITECTURE.md explains why).
- **Server tests on Node 20 were not run in the build environment** (its
  network blocks the native-module download). The pinned `better-sqlite3`
  supports Node 20, and migrate + seed have been run successfully on Node 20.20.2.
- **Server dev-tooling advisories**: `npm audit` on the server reports issues
  in dev-only tooling (the older vitest 2 test runner and esbuild via
  drizzle-kit); `npm audit --omit=dev` reports none, so nothing in the running
  API is affected. Upgrading the server's vitest failed with the npm resolver
  crash described above. The client audit is clean.


## 15. Image optimization

Uploaded images get responsive WebP + JPEG derivatives automatically
(`server/src/services/imageOptimizer.js`); originals are never modified.
`<ResponsiveImage>` builds the `<picture>`/`srcset` on the client. Backfill
existing uploads (or restore from backup) with:

```bash
cd server && npm run optimize:images           # only what's missing/stale
cd server && npm run optimize:images -- --force
cd server && npm run optimize:images -- --avif # optional; ~10s per size, see docs/IMAGE_OPTIMIZATION.md
```

Derivatives live in `server/uploads/optimized/` (with `manifest.json`), served
`immutable` for a year. Include that folder in backups/object storage, or
regenerate it with the command above.

**Always measure the production build**, not `npm run dev` — Vite's dev server
serves hundreds of unbundled modules and scores far worse under Lighthouse:
`cd client && npm run build && npm run preview` (port 4173).
