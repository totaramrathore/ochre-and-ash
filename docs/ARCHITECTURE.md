# Architecture

## Domain transformation (interior design → art gallery)

The application began as an interior-design studio site. The frontend
architecture, design system, auth, error handling, upload handling and test
setup were kept; the domain layer was replaced. This is what each old concept
became, and why.

| Interior-design concept | Art-gallery concept | Notes |
|---|---|---|
| Project | **Artwork** | Gains `medium`, `style`, `dimensions`, `year`, `price`, `availability`; loses client/area/location. Requires an **artist**. |
| Project images | **Artwork images** | Same shape (url, alt text, order). |
| (none) | **Artist** | New entity. One artist → many artworks (`ON DELETE RESTRICT`: an artist with work can't be deleted). |
| (none) | **Collection** | New entity. An artwork belongs to zero or one collection (`ON DELETE SET NULL`). |
| Service | **Offering** (commissions & services) | Same shape, renamed. Table `offerings`. |
| Project category / blog category | **Category** (`type` = `ARTWORK` \| `BLOG`) | Same one-table-two-types pattern, enum value changed. |
| Blog | **Art journal** | Unchanged structurally. |
| Contact request | **Enquiry** | `projectType` → `enquiryType`; new `artworkOfInterest`. |
| Testimonial | Testimonial | Unchanged; content is now collectors and gallery partners. |
| Team page (hard-coded) | Removed | The live Artists page is the single source of truth, so no duplicated static bios. |
| (none) | **Hero media** | New. Rotating background images/video per page, added after initial launch — see below. |

**Modeling decisions worth knowing**

- **Medium and style are columns on `artworks`, not tables.** A gallery of this
  size gains nothing from a `mediums` join table, and free text like
  "Oil on linen" is what collectors actually read. Filtering is by
  *category* (a real taxonomy) and *availability*.
- **One enquiry table, not enquiry + commission-request.** Both are "a visitor
  wants something"; an `enquiryType` distinguishes them. Two tables with
  near-identical columns would only add joins.
- **`artworkOfInterest` is free text, not a foreign key.** An enquiry is a
  historical record: if the artwork is later renamed or deleted, the enquiry
  should still read correctly.
- **Price is whole USD, nullable.** `null` means "price on enquiry"; the UI
  hides price entirely for `NOT_FOR_SALE`. There is deliberately no cart or
  checkout: purchases go through enquiries, which suits one-of-one originals.
- **Not modeled:** exhibitions as their own entity (they're covered by
  collections plus the "Exhibitions" journal category), and any separate
  mediums/styles taxonomy.

## Hero backgrounds

`hero_media` rows are keyed by a fixed `page` string (`home`, `gallery`, …),
not a foreign key, because they belong to a route/section rather than a
content record — the same shape a CMS "page builder" region would use. The
valid keys are defined once server-side (`HERO_PAGE_KEYS` in
`validators/heroMediaValidators.js`) and mirrored client-side
(`utils/heroPages.js`) for the admin page picker; keep both lists in sync if a
page is ever added or removed.

`HeroBackground` (client) renders nothing when a page has no slides, so the
`Hero` component and `PageHeader` both keep their original static background
as a fallback — nothing changes for a page the admin hasn't touched. With one
slide it's a static image/video; with two or more it crossfades on a timer
(paused at the first slide when the visitor prefers reduced motion). Uploads
for this feature go through the separate `/api/uploads/media` endpoint (wider
MIME allow-list including MP4/WebM, 40MB cap) rather than the default
`/api/uploads` used by every other image field, so ordinary photo uploads
elsewhere in the app keep their smaller, stricter limit.

The homepage's "Our philosophy" section (`home_intro`) reuses the same table
and admin screen but isn't a rotation: `IntroSection` renders the first two
slides (by order) as two permanent side-by-side panels, falling back to a
decorative gradient for either panel that has no slide configured.

**A subtlety that was a real bug once:** `api.get()` sends the caller's JWT
(if any) on every request by default, which is correct for the admin's own
management queries — they need to see inactive/unpublished content. But
`useHeroMedia` backs the actual public rendering, not an admin screen, so it
calls `api.get(path, { auth: false })` explicitly. Without that, a staff
member merely being logged in *elsewhere in the same browser* would cause
their token to ride along on this "public" request, the server's intentional
staff-preview behavior would kick in, and an inactive slide would keep
appearing to that one visitor — making the Active toggle look broken even
though the server-side logic was correct all along. The same risk applies to
any other hook that's meant to represent the true public view.

## Request lifecycle (a write request, end to end)

Example: an EDITOR uploads a cover image and saves a new artwork.

1. **Client**: `ImageUploadField` validates type/size, POSTs a multipart body
   to `/api/uploads` (`lib/api.js` attaches the Bearer token). The server
   returns `/uploads/<uuid>.png`, which becomes the field's value.
   `AdminArtworkFormPage` then calls `api.post("/artworks", payload)`. In dev,
   Vite proxies `/api`, `/uploads` and `/sitemap.xml` to the Express server.
2. **Middleware chain** (`server/src/app.js`): `helmet`, CORS, compression,
   JSON parsing, API-wide rate limiter, then the route match.
3. **Route** (`artworkRoutes.js`): `requireAuth` verifies the JWT,
   `requireRole("ADMIN","EDITOR")` checks the role, `validate(createArtworkSchema)`
   parses the body with Zod. Any violation short-circuits to `422` before the
   controller runs.
4. **Controller** (`artworkController.createArtwork`): generates a unique slug,
   inserts the artwork and its images with Drizzle. A foreign-key violation
   (e.g. an `artistId` that doesn't exist) is mapped by the error handler to
   `409 REFERENCE_CONFLICT`, never a 500.
5. **Response**: `{ success: true, data }` with `201`.
6. **Client**: React Query invalidates `["admin","artworks"]`, `["artworks"]`,
   `["artists"]` and `["collections"]`, so the admin table, the public gallery,
   the artist page and collection pages all refetch.

Unexpected errors are logged in full server-side and returned to the client as
a generic message with no stack trace or driver detail.

## Backend structure

```
server/src/
├── app.js               Express app: middleware, route mounting, /sitemap.xml
├── server.js            Entry point
├── config/env.js        Validated environment (JWT_SECRET required; ≥32 chars in prod)
├── db/
│   ├── schema.js        Drizzle tables (the data model)
│   ├── client.js        better-sqlite3 connection (foreign_keys = ON, WAL)
│   ├── migrate.js       Applies SQL migrations
│   ├── seed.js          Idempotent demo content (safe to re-run)
│   └── migrations/      Generated SQL, checked in
├── middleware/          auth (requireAuth/requireRole), optionalAuth, validate, errorHandler
├── validators/          Zod schemas per resource
├── controllers/         artist, artwork, collection, offering, blog, category,
│                        testimonial, contact, upload, dashboard, sitemap, auth
├── routes/              One file per resource, wiring middleware → controller
└── utils/               API envelope, asyncHandler, bcrypt/JWT helpers, slugs/pagination
```

Routes declare *who may call this and with what shape of data*; controllers
contain *what happens*. Nothing queries the database outside a controller and
nothing does auth or validation inside one.

## Frontend structure

```
client/src/
├── App.jsx / main.jsx       Providers and routes
├── lib/api.js               fetch wrapper: token injection, error normalisation
├── context/AuthContext.jsx  JWT session
├── hooks/                   React Query hooks per resource, useDebouncedValue,
│                            useFilteredPage (page resets when filters change),
│                            usePageMeta (title, description, Open Graph, canonical, JSON-LD)
├── components/
│   ├── layout/              Header, Footer, PublicLayout
│   ├── ui/                  Button, Container, states, Pagination, Rating, PageHeader…
│   ├── home/                Homepage sections
│   ├── artworks/ artists/ collections/ blog/   Domain cards and filters
│   └── admin/               ConfirmDeleteButton, ImageUploadField, FormField, StatusBadge, formHelpers
├── pages/                   One per route; admin pages under pages/admin/
├── routes/ProtectedRoute.jsx
└── utils/                   formatters (price, availability, dates), offeringIcons
```

**Public routes**: `/`, `/about`, `/gallery`, `/gallery/:slug`, `/artists`,
`/artists/:slug`, `/collections`, `/collections/:slug`, `/commissions`,
`/commissions/:slug`, `/blog`, `/blog/:slug`, `/contact`. **Admin**:
`/admin`, `/admin/artworks[/:id]`, `/admin/artists`, `/admin/collections`,
`/admin/offerings`, `/admin/blog[/:id]`, `/admin/testimonials`,
`/admin/submissions`.

**State**: server data lives in React Query; local UI state is `useState`.
Derived state is computed during render rather than synced in effects (for
example the pagination reset and the mobile-menu open state). The admin edit
forms are split into a fetching wrapper and a form component keyed by record
id, so the form's initial state is computed once instead of copied in an effect.

**`ProtectedRoute` is UX, not security.** Every authorization decision is
re-checked by `requireAuth`/`requireRole` on the server.

## Hero media vs. a record's own image

These are two different things and shouldn't be confused:

- **Hero media** (`hero_media` table, Admin → Hero backgrounds) is a *page-level*
  background — the same for every visitor to that page (e.g. everyone who
  visits `/collections`). It can rotate, and a page with none just falls back
  to its plain static look.
- A record's **own image** (`artworks.coverImage`, `artists.profileImage`,
  `collections.coverImage`) belongs to that one artwork/artist/collection and
  is set when it's created or edited. `ArtworkDetailPage`, `ArtistDetailPage`
  and `CollectionDetailPage` all render this directly — never hero media —
  because a hero-media background is shared across every record of that type,
  while a detail page must show the image for *that specific* record. Reusing
  the listing page's hero media on a detail page would show the same
  background for every artwork/artist/collection regardless of which one the
  visitor opened, which is wrong.

## Image handling

Uploads go through `POST /api/uploads` (staff only): MIME allow-list (JPEG,
PNG, WebP), 5 MB cap, one file per request, and a server-generated UUID
filename, so the client's filename is never used. Every image field in the
admin accepts either an upload or a pasted URL, and stores just a URL string.
Gallery images use `loading="lazy"`.

There is no server-side resizing or responsive `srcset` generation (see the
README's known limitations).

## Key decisions

- **Drizzle + SQLite** rather than Prisma + PostgreSQL: Prisma's engine binary
  can't be downloaded in the build environment. The schema is plain relational
  and portable to PostgreSQL by swapping the driver.
- **JWT over sessions**: no session store, so the API is stateless.
- **Slugs generated server-side** with collision handling in one place
  (`uniqueSlug`). Detail endpoints also accept an id so the admin can load a
  record by id without a list-then-lookup round trip.
- **EDITORs may edit only their own journal posts**; ADMIN may edit or delete
  any, and only ADMIN can delete artworks, artists, collections, offerings,
  testimonials and enquiries. Enforced in middleware/controllers.
- **Frontend test toolchain works on Node 20 and 22**: `vitest@4.1` with a
  plugin-free test config, `jsdom@27` and `@testing-library/jest-dom@6` (the
  newest jsdom / jest-dom releases require Node 22+; older vitest 4.0 has
  security advisories). **Keep `client/package-lock.json`**: deleting it and
  resolving from scratch trips an npm 10.x resolver crash with this vitest
  version, whereas `npm ci` / `npm install` from the committed lockfile is fine.
