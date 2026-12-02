import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { loginAs } from "./helpers.js";
import { seededIds } from "./setup.js";

const app = createApp();
let adminToken;
let editorToken;
let createdArtworkId;

beforeAll(async () => {
  adminToken = await loginAs(app, "ADMIN");
  editorToken = await loginAs(app, "EDITOR");
});

describe("Artworks API", () => {
  it("rejects artwork creation with no auth", async () => {
    const res = await request(app).post("/api/artworks").send({ title: "Should Fail" });
    expect(res.status).toBe(401);
  });

  it("rejects artwork creation with invalid data even when authenticated", async () => {
    const res = await request(app)
      .post("/api/artworks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "ab" }); // missing required fields (medium, year, artistId, etc.)

    expect(res.status).toBe(422);
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });

  it("allows an EDITOR to create a valid artwork", async () => {
    const res = await request(app)
      .post("/api/artworks")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({
        title: "Automated Test Piece",
        medium: "Oil on canvas",
        year: 2024,
        summary: "A piece created directly by the automated test suite.",
        description: "This artwork exists only to validate the create → read → update → delete lifecycle end to end.",
        coverImage: "https://example.com/cover.jpg",
        artistId: seededIds.artistId,
        images: [
          { url: "https://example.com/1.jpg", altText: "Detail one" },
          { url: "https://example.com/2.jpg", altText: "Detail two" },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.slug).toBe("automated-test-piece");
    createdArtworkId = res.body.data.id;
  });

  it("generates a unique slug when titles collide", async () => {
    const res = await request(app)
      .post("/api/artworks")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({
        title: "Automated Test Piece",
        medium: "Oil on canvas",
        year: 2024,
        summary: "A second artwork with a duplicate title to test slug de-duplication.",
        description: "This artwork intentionally reuses a title to confirm slugs never collide across records.",
        coverImage: "https://example.com/cover2.jpg",
        artistId: seededIds.artistId,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.slug).toBe("automated-test-piece-2");
  });

  it("returns the artwork with images and joined artist data by slug", async () => {
    const res = await request(app).get("/api/artworks/automated-test-piece");
    expect(res.status).toBe(200);
    expect(res.body.data.images).toHaveLength(2);
    expect(res.body.data.artistName).toBe("Test Artist");
  });

  it("defaults availability to AVAILABLE when not specified", async () => {
    const res = await request(app).get("/api/artworks/automated-test-piece");
    expect(res.body.data.availability).toBe("AVAILABLE");
  });

  it("returns 404 for an artwork that does not exist", async () => {
    const res = await request(app).get("/api/artworks/does-not-exist");
    expect(res.status).toBe(404);
  });

  it("paginates the public artwork list", async () => {
    const res = await request(app).get("/api/artworks?page=1&pageSize=1");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.meta.pageSize).toBe(1);
    expect(res.body.meta.total).toBeGreaterThanOrEqual(2);
  });

  it("allows an ADMIN to update an artwork", async () => {
    const res = await request(app)
      .patch(`/api/artworks/${createdArtworkId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isFeatured: true, availability: "SOLD" });

    expect(res.status).toBe(200);
    expect(res.body.data.isFeatured).toBe(true);
    expect(res.body.data.availability).toBe("SOLD");
  });

  it("forbids a non-admin role from deleting", async () => {
    const res = await request(app)
      .delete(`/api/artworks/${createdArtworkId}`)
      .set("Authorization", `Bearer ${editorToken}`);
    expect(res.status).toBe(403);
  });

  it("allows an ADMIN to delete an artwork", async () => {
    const res = await request(app)
      .delete(`/api/artworks/${createdArtworkId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(204);

    const check = await request(app).get(`/api/artworks/automated-test-piece`);
    expect(check.status).toBe(404);
  });
});
