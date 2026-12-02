# API Reference

Base URL: `/api` (e.g. `http://localhost:5000/api` in local dev). The one
exception is `GET /sitemap.xml`, served from the API origin root.

## Conventions

**Response envelope**, every endpoint returns one of:

```json
{ "success": true, "data": { /* or [] */ }, "meta": { "page": 1, "pageSize": 8, "total": 42, "totalPages": 6 } }
```
```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid request data.", "details": [{ "path": "email", "message": "Enter a valid email address." }] } }
```

`meta` is present only on paginated list endpoints.

**Auth**: protected endpoints need `Authorization: Bearer <token>` from
`POST /api/auth/login`. Roles: `ADMIN`, `EDITOR`. On endpoints marked
*optional*, sending a staff token additionally reveals unpublished records;
anonymous callers only ever see published ones.

**Error codes**: `VALIDATION_ERROR` (422), `UNAUTHORIZED` (401), `FORBIDDEN`
(403), `NOT_FOUND` (404), `CONFLICT` (409, duplicate value),
`REFERENCE_CONFLICT` (409, missing referenced record or record still in use),
`UPLOAD_ERROR` (400), `RATE_LIMITED` (429), `INTERNAL_ERROR` (500).

---

## Auth

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | none | `{ email, password }` → `{ token, user }`. 10 attempts / 15 min / IP. |
| GET | `/auth/me` | Bearer | Current user `{ id, name, email, role }`. |
| POST | `/auth/change-password` | Bearer | `{ currentPassword, newPassword }` (min 8 chars). |

## Commerce (cart, orders)

All of these require a logged-in user (`Authorization: Bearer <token>`).

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/auth/register` | `{name, email, password}`: always creates a CUSTOMER; returns `{token, user}` |
| GET | `/cart` | Items with per-item `problem` (if unavailable), `subtotal`, `total`, `itemCount`, `hasProblems` |
| POST | `/cart/items` | `{artworkId, quantity}`: 409 if sold / not for sale / over stock |
| PATCH | `/cart/items/:id` | `{quantity}` |
| DELETE | `/cart/items/:id` | Remove one item (returns the cart) |
| DELETE | `/cart` | Clear the cart |
| POST | `/orders` | Checkout: `{customerName, customerEmail, customerPhone, shippingAddress, shippingCity, shippingPostalCode, shippingCountry, notes?}`. Prices come from the DB. 409 `CART_UNAVAILABLE` if stock changed. |
| GET | `/orders` | Own order history |
| GET | `/orders/:id` | Own order (404 for others' orders) |
| POST | `/orders/:id/cancel` | Own order, only while PENDING; restocks |
| GET | `/admin/orders` | ADMIN. `?page&pageSize&status&search` |
| GET | `/admin/orders/:id` | ADMIN |
| PATCH | `/admin/orders/:id/status` | ADMIN. `{status}`; allowed moves: PENDING→CONFIRMED/CANCELLED, CONFIRMED→SHIPPED/CANCELLED, SHIPPED→DELIVERED. Cancelling restocks. |
| DELETE | `/admin/orders/:id` | ADMIN. Only CANCELLED/DELIVERED orders |

## Artworks

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/artworks` | optional | Paginated list. Query: `page`, `pageSize` (≤50), `category` (slug), `artist` (slug), `collection` (slug), `availability` (`AVAILABLE`\|`SOLD`\|`NOT_FOR_SALE`), `featured`, `search` (title/summary/medium). |
| GET | `/artworks/meta/media` | none | Distinct mediums in use by published work. |
| GET | `/artworks/:slug` | optional | Detail by slug **or id**: images, joined artist/category/collection, up to 3 more works by the same artist. |
| POST | `/artworks` | ADMIN/EDITOR | Create. Required: `title, medium, year, summary, description, coverImage, artistId`. Optional: `style, dimensions, price` (whole USD, `null` = on enquiry), `availability`, `categoryId`, `collectionId`, `isFeatured`, `isPublished`, `order`, `images: [{url, altText, order?}]`. |
| PATCH | `/artworks/:id` | ADMIN/EDITOR | Partial update. Passing `images` replaces the whole additional-image set. |
| DELETE | `/artworks/:id` | ADMIN | Deletes the artwork and its images. |

## Artists

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/artists` | optional | All published artists, ordered. |
| GET | `/artists/:slug` | optional | Artist plus their published artworks. |
| POST | `/artists` | ADMIN/EDITOR | `{ name, bio (≥20 chars), profileImage, statement?, specialties?, isPublished?, order? }`. |
| PATCH | `/artists/:id` | ADMIN/EDITOR | Partial update. |
| DELETE | `/artists/:id` | ADMIN | `409 CONFLICT` while the artist still has artworks. |

## Collections

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/collections` | optional | Published collections, ordered. |
| GET | `/collections/:slug` | optional | Collection plus its published artworks (with `artistName`). |
| POST | `/collections` | ADMIN/EDITOR | `{ title, description, coverImage, isFeatured?, isPublished?, order? }`. An artwork joins a collection via its own `collectionId`. |
| PATCH | `/collections/:id` | ADMIN/EDITOR | Partial update. |
| DELETE | `/collections/:id` | ADMIN | Artworks are kept and detached (`collectionId` → null). |

## Commissions & services (`offerings`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/offerings` | optional | Published offerings, ordered. |
| GET | `/offerings/:slug` | optional | Detail. |
| POST | `/offerings` | ADMIN/EDITOR | `{ title, summary, description, icon, order?, isPublished? }`. `icon` is one of `brush, palette, compass, gallery, scroll, frame`. |
| PATCH | `/offerings/:id` | ADMIN/EDITOR | Partial update. |
| DELETE | `/offerings/:id` | ADMIN | |

## Journal (`blog`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/blog` | optional | Paginated. Query: `page`, `pageSize`, `category` (slug), `search`. |
| GET | `/blog/:slug` | optional | Detail by slug **or id**, plus related posts (same category). |
| POST | `/blog` | ADMIN/EDITOR | Author = caller. |
| PATCH / DELETE | `/blog/:id` | ADMIN/EDITOR | EDITOR: own posts only. ADMIN: any. |

## Categories

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/categories?type=ARTWORK\|BLOG` | none | |
| POST | `/categories` | ADMIN/EDITOR | `{ name, type }`. |
| DELETE | `/categories/:id` | ADMIN | Artworks/posts using it are detached. |

## Testimonials

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/testimonials` | optional | Published only, unless staff. |
| POST / PATCH / DELETE | `/testimonials[/:id]` | ADMIN/EDITOR (DELETE: ADMIN) | |

## Enquiries (`contact`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/contact` | none | `{ name, email, message, phone?, enquiryType?, artworkOfInterest?, budgetRange?, website? }`. `website` is a honeypot, leave blank. 5 per hour per IP. |
| GET | `/contact` | ADMIN/EDITOR | Paginated inbox, newest first. |
| PATCH | `/contact/:id/status` | ADMIN/EDITOR | `{ status: "NEW"\|"READ"\|"ARCHIVED" }`. |
| DELETE | `/contact/:id` | ADMIN | |

## Hero backgrounds (`hero-media`)

Rotating background images/video shown behind a page's hero or header banner.

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/hero-media?page=<key>` | optional | Active slides for that page, in order. Staff additionally see inactive ones. `page` must be one of: `home, home_intro, about, gallery, artists, collections, commissions, blog, contact`. |
| POST | `/hero-media` | ADMIN/EDITOR | `{ page, type: "IMAGE"\|"VIDEO", url, order?, isActive? }`. |
| PATCH | `/hero-media/:id` | ADMIN/EDITOR | Partial update — used for reordering (`order`) and toggling (`isActive`). |
| DELETE | `/hero-media/:id` | ADMIN | |

A page with zero slides simply shows its plain default background (nothing
extra to configure); one slide gives a static background; two or more rotate
automatically every 6 seconds with a crossfade. Rotation pauses (first slide
only) when the visitor's OS/browser requests reduced motion.

`home_intro` is a special case: it feeds the homepage's "Our philosophy"
section, which shows two static side-by-side panels rather than a rotating
background. Only the first two slides (by order) are used, each shown
permanently (no rotation). Zero, one, or two slides can be set independently —
an unset panel keeps its decorative gradient.

**Important:** the public-facing request for this data is always made
without an auth token, even if the visitor's browser also holds a staff
session (e.g. an admin with the dashboard open in another tab). This is
deliberate: the Active/Inactive toggle must behave identically for every
viewer. Only the admin management screen itself (which needs to see and
toggle inactive items) queries this endpoint with a token.

## Uploads

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/uploads` | ADMIN/EDITOR | `multipart/form-data`, field `image`. JPEG/PNG/WebP, ≤5 MB, stored under a server-generated name. Returns `{ url, size, mimeType }`; use `url` as an image field value. |
| POST | `/uploads/media` | ADMIN/EDITOR | Same as above, plus MP4/WebM video, ≤40 MB. Used by the Hero backgrounds admin screen only — other image fields intentionally keep the smaller allow-list and size cap. |

## Other

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/admin/stats` | ADMIN/EDITOR | Counts: artworks, artists, collections, offerings, blogPosts, testimonials, newSubmissions, totalSubmissions. |
| GET | `/health` | none | Liveness: `{ status: "ok" }`. |
| GET | `/sitemap.xml` (root, not under `/api`) | none | XML sitemap of static pages plus published artworks, artists, collections, offerings and articles. Drafts are never listed. |

## Example: adding an artwork

```bash
curl -X POST http://localhost:5000/api/artworks \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{
    "title": "Harbour, Late Afternoon",
    "artistId": "<artist id>",
    "medium": "Oil on canvas", "year": 2025, "dimensions": "24 x 36 in",
    "price": 3800, "availability": "AVAILABLE",
    "summary": "A harbour scene painted in the last hour of daylight.",
    "description": "Painted over four evenings from the same spot on the quay...",
    "coverImage": "/uploads/<file from POST /api/uploads>"
  }'
```
