import { eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { artworks, artists, collections, offerings, blogPosts } from "../db/schema.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const STATIC_PATHS = ["/", "/about", "/gallery", "/artists", "/collections", "/commissions", "/blog", "/contact"];

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);
}

// Built from published content only, so unpublished drafts never leak into
// search engines. URLs point at the public site (SITE_URL), not the API.
export const getSitemap = asyncHandler(async (req, res) => {
  const [art, people, sets, services, posts] = await Promise.all([
    db.select({ slug: artworks.slug, updatedAt: artworks.updatedAt }).from(artworks).where(eq(artworks.isPublished, true)),
    db.select({ slug: artists.slug, updatedAt: artists.updatedAt }).from(artists).where(eq(artists.isPublished, true)),
    db.select({ slug: collections.slug, updatedAt: collections.updatedAt }).from(collections).where(eq(collections.isPublished, true)),
    db.select({ slug: offerings.slug, updatedAt: offerings.updatedAt }).from(offerings).where(eq(offerings.isPublished, true)),
    db.select({ slug: blogPosts.slug, updatedAt: blogPosts.updatedAt }).from(blogPosts).where(eq(blogPosts.isPublished, true)),
  ]);

  const entries = [
    ...STATIC_PATHS.map((path) => ({ path })),
    ...art.map((r) => ({ path: `/gallery/${r.slug}`, lastmod: r.updatedAt })),
    ...people.map((r) => ({ path: `/artists/${r.slug}`, lastmod: r.updatedAt })),
    ...sets.map((r) => ({ path: `/collections/${r.slug}`, lastmod: r.updatedAt })),
    ...services.map((r) => ({ path: `/commissions/${r.slug}`, lastmod: r.updatedAt })),
    ...posts.map((r) => ({ path: `/blog/${r.slug}`, lastmod: r.updatedAt })),
  ];

  const urls = entries
    .map((e) => {
      const lastmod = e.lastmod ? `<lastmod>${escapeXml(new Date(e.lastmod.replace(" ", "T") + (e.lastmod.includes("Z") ? "" : "Z")).toISOString().slice(0, 10))}</lastmod>` : "";
      return `  <url><loc>${escapeXml(env.SITE_URL + e.path)}</loc>${lastmod}</url>`;
    })
    .join("\n");

  res
    .type("application/xml")
    .set("Cache-Control", "public, max-age=3600")
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
});

// Generated from the same SITE_URL as the sitemap above, rather than kept as
// a static file, specifically so the `Sitemap:` directive is always an
// absolute URL — crawlers (and Lighthouse's SEO audit) reject a relative
// one, and a static file would otherwise need a manual edit on every
// deployment to a new domain.
export const getRobotsTxt = asyncHandler(async (req, res) => {
  res
    .type("text/plain")
    .set("Cache-Control", "public, max-age=3600")
    .send(
      [
        "User-agent: *",
        "Disallow: /admin",
        "Disallow: /login",
        "Allow: /",
        "",
        `Sitemap: ${env.SITE_URL}/sitemap.xml`,
        "",
      ].join("\n")
    );
});
