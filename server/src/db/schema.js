// Ochre & Ash — Artist & Artwork Gallery. Relational data model (Drizzle ORM).
//
// Domain transformation note: this replaces the previous interior-design
// schema (projects/services) with an art-business domain (artists/artworks/
// collections/offerings). See docs/ARCHITECTURE.md "Domain Transformation"
// for the full mapping and the reasoning behind each modeling choice.
//
// SQLite (via better-sqlite3) remains the datasource for the same reason as
// before: zero external services, no native-binary downloads from blocked
// hosts. Portable to PostgreSQL by swapping the driver — see README.

import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

const timestamps = {
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
};

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["ADMIN", "EDITOR", "CUSTOMER"] }).notNull().default("EDITOR"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
});

// Shared by artworks and blog posts via `type` — mirrors how a real gallery
// CMS keeps one category taxonomy table rather than two near-identical ones.
export const categories = sqliteTable("categories", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: text("type", { enum: ["ARTWORK", "BLOG"] }).notNull(),
  ...timestamps,
});

export const artists = sqliteTable("artists", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  bio: text("bio").notNull(),
  statement: text("statement"), // artistic statement/philosophy — optional, longer-form
  specialties: text("specialties"), // short comma-separated display line, e.g. "Oil, Portraiture"
  profileImage: text("profile_image").notNull(),
  isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [index("artists_published_order_idx").on(t.isPublished, t.order)]);

export const collections = sqliteTable("collections", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull(),
  coverImage: text("cover_image").notNull(),
  isFeatured: integer("is_featured", { mode: "boolean" }).notNull().default(false),
  isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [index("collections_published_featured_idx").on(t.isPublished, t.isFeatured)]);

// Commissions / studio services (was "services" in the interior-design
// domain) — same shape, renamed for the art-business context.
export const offerings = sqliteTable("offerings", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  order: integer("order").notNull().default(0),
  isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [index("offerings_published_order_idx").on(t.isPublished, t.order)]);

export const artworks = sqliteTable("artworks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  medium: text("medium").notNull(), // e.g. "Oil on canvas"
  style: text("style"), // e.g. "Abstract", "Contemporary" — descriptive, not a taxonomy
  dimensions: text("dimensions"), // e.g. "24 x 36 in"
  year: integer("year").notNull(),
  price: integer("price"), // in whole currency units (USD); null = price on enquiry
  // Units on hand. Originals have 1; editions/prints may have more. Checkout
  // decrements it atomically; at 0 the work flips to SOLD.
  stock: integer("stock").notNull().default(1),
  availability: text("availability", { enum: ["AVAILABLE", "SOLD", "NOT_FOR_SALE"] })
    .notNull()
    .default("AVAILABLE"),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  coverImage: text("cover_image").notNull(),
  isFeatured: integer("is_featured", { mode: "boolean" }).notNull().default(false),
  isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
  order: integer("order").notNull().default(0),
  artistId: text("artist_id").notNull().references(() => artists.id, { onDelete: "restrict" }),
  categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
  collectionId: text("collection_id").references(() => collections.id, { onDelete: "set null" }),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [
  index("artworks_published_featured_idx").on(t.isPublished, t.isFeatured),
  index("artworks_artist_idx").on(t.artistId),
  index("artworks_category_idx").on(t.categoryId),
  index("artworks_collection_idx").on(t.collectionId),
  index("artworks_availability_idx").on(t.availability),
]);

export const artworkImages = sqliteTable("artwork_images", {
  id: text("id").primaryKey(),
  url: text("url").notNull(),
  altText: text("alt_text").notNull(),
  order: integer("order").notNull().default(0),
  artworkId: text("artwork_id").notNull().references(() => artworks.id, { onDelete: "cascade" }),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [index("artwork_images_artwork_idx").on(t.artworkId)]);

export const blogPosts = sqliteTable("blog_posts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  coverImage: text("cover_image").notNull(),
  isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
  publishedAt: text("published_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  authorId: text("author_id").notNull().references(() => users.id, { onDelete: "restrict" }),
  categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [
  index("blog_published_at_idx").on(t.isPublished, t.publishedAt),
  index("blog_category_idx").on(t.categoryId),
  index("blog_author_idx").on(t.authorId),
]);

export const testimonials = sqliteTable("testimonials", {
  id: text("id").primaryKey(),
  clientName: text("client_name").notNull(),
  clientRole: text("client_role"), // e.g. "Private Collector", "Gallery Director"
  quote: text("quote").notNull(),
  rating: integer("rating").notNull().default(5),
  avatar: text("avatar"),
  isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
  order: integer("order").notNull().default(0),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [index("testimonials_published_order_idx").on(t.isPublished, t.order)]);

// A visitor enquiry — covers general contact, commission requests, and
// "interested in this artwork" enquiries with the same table (an enquiryType
// field distinguishes them), rather than a separate CommissionRequest table
// with near-identical columns. Documented simplification — see ARCHITECTURE.md.
export const contactSubmissions = sqliteTable("contact_submissions", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  enquiryType: text("enquiry_type"), // e.g. "Purchase enquiry", "Commission", "General"
  artworkOfInterest: text("artwork_of_interest"), // free-text title, kept simple (no FK — see ARCHITECTURE.md)
  budgetRange: text("budget_range"),
  message: text("message").notNull(),
  status: text("status", { enum: ["NEW", "READ", "ARCHIVED"] }).notNull().default("NEW"),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [index("contact_status_created_idx").on(t.status, t.createdAt)]);

// Rotating background media (images or short video clips) for a page's hero
// or header banner. `page` is a free-standing key (see PAGE_KEYS on the
// frontend) rather than a foreign key, since it names a route/section, not a
// content record — the same pattern a CMS "page builder" region would use.
export const heroMedia = sqliteTable("hero_media", {
  id: text("id").primaryKey(),
  page: text("page").notNull(),
  type: text("type", { enum: ["IMAGE", "VIDEO"] }).notNull(),
  url: text("url").notNull(),
  order: integer("order").notNull().default(0),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [index("hero_media_page_active_order_idx").on(t.page, t.isActive, t.order)]);

export const siteSettings = sqliteTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
});

// ---------------------------------------------------------------------------
// Commerce: carts and orders
// ---------------------------------------------------------------------------

// One row per (customer, artwork). Server-side so the cart follows the
// customer across devices and the API can validate availability on every read.
export const cartItems = sqliteTable("cart_items", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  artworkId: text("artwork_id").notNull().references(() => artworks.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(1),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [
  uniqueIndex("cart_items_user_artwork_uq").on(t.userId, t.artworkId),
  index("cart_items_user_idx").on(t.userId),
]);

export const ORDER_STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

// Customer details and prices are copied onto the order (snapshot) so history
// stays correct even if the artwork is later edited/deleted or the user changes.
export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  status: text("status", { enum: ORDER_STATUSES }).notNull().default("PENDING"),
  paymentMethod: text("payment_method", { enum: ["COD"] }).notNull().default("COD"),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  shippingAddress: text("shipping_address").notNull(),
  shippingCity: text("shipping_city").notNull(),
  shippingPostalCode: text("shipping_postal_code").notNull(),
  shippingCountry: text("shipping_country").notNull(),
  notes: text("notes"),
  subtotal: integer("subtotal").notNull(),
  shippingFee: integer("shipping_fee").notNull().default(0),
  total: integer("total").notNull(),
  createdAt: text("created_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
  updatedAt: text("updated_at").notNull().default(sql`(CURRENT_TIMESTAMP)`),
}, (t) => [
  index("orders_user_created_idx").on(t.userId, t.createdAt),
  index("orders_status_created_idx").on(t.status, t.createdAt),
]);

export const orderItems = sqliteTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  artworkId: text("artwork_id").references(() => artworks.id, { onDelete: "set null" }),
  artworkTitle: text("artwork_title").notNull(),
  artworkSlug: text("artwork_slug").notNull(),
  artistName: text("artist_name").notNull(),
  unitPrice: integer("unit_price").notNull(),
  quantity: integer("quantity").notNull(),
  lineTotal: integer("line_total").notNull(),
}, (t) => [index("order_items_order_idx").on(t.orderId)]);
