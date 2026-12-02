import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { loginAs } from "./helpers.js";
import { seededIds } from "./setup.js";

const app = createApp();

describe("GET /sitemap.xml", () => {
  it("returns valid XML with the static pages and published artworks and artists", async () => {
    const adminToken = await loginAs(app, "ADMIN");
    await request(app).post("/api/artworks").set("Authorization", `Bearer ${adminToken}`).send({
      title: "Sitemap Visible", medium: "Oil", year: 2025, summary: "A published piece for the sitemap test.",
      description: "This one is published, so it must be listed.", coverImage: "https://example.com/a.jpg", artistId: seededIds.artistId,
    });
    await request(app).post("/api/artworks").set("Authorization", `Bearer ${adminToken}`).send({
      title: "Sitemap Hidden Draft", medium: "Oil", year: 2025, summary: "An unpublished piece for the sitemap test.",
      description: "This one is a draft, so it must never be listed.", coverImage: "https://example.com/b.jpg", artistId: seededIds.artistId, isPublished: false,
    });

    const res = await request(app).get("/sitemap.xml");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/xml/);
    expect(res.text).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(res.text).toContain("/gallery</loc>");
    expect(res.text).toContain("/gallery/sitemap-visible</loc>");
    expect(res.text).toContain("/artists/test-artist</loc>");
    expect(res.text).not.toContain("sitemap-hidden-draft");
    expect(res.text).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  });
});

describe("GET /robots.txt", () => {
  it("serves an absolute Sitemap URL (a relative one is invalid for crawlers) and blocks admin routes", async () => {
    const res = await request(app).get("/robots.txt");
    expect(res.status).toBe(200);
    expect(res.type).toBe("text/plain");
    expect(res.text).toMatch(/^Sitemap: https?:\/\/.+\/sitemap\.xml$/m);
    expect(res.text).toContain("Disallow: /admin");
  });
});
