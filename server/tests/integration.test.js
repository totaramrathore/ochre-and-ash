import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { seededIds } from "./setup.js";

const app = createApp();
let adminToken;

beforeAll(async () => {
  const res = await request(app).post("/api/auth/login").send({ email: "admin@test.local", password: "Password123!" });
  adminToken = res.body.data.token;
});

describe("Integration: admin creates an artwork and it reaches the public gallery", () => {
  it("login → dashboard → create → public listing → public detail → unpublish → hidden", async () => {
    // Dashboard reachable with the token
    const before = await request(app).get("/api/admin/stats").set("Authorization", `Bearer ${adminToken}`);
    expect(before.status).toBe(200);
    const artworksBefore = before.body.data.artworks;

    // Create
    const created = await request(app)
      .post("/api/artworks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Integration Flow Piece",
        medium: "Charcoal on paper",
        year: 2025,
        price: 1200,
        summary: "Created by the integration test to prove the admin-to-public path.",
        description: "This artwork is created through the admin API and must then appear in the public gallery.",
        coverImage: "https://example.com/flow.jpg",
        artistId: seededIds.artistId,
        isFeatured: true,
      });
    expect(created.status).toBe(201);

    // Dashboard count reflects it
    const after = await request(app).get("/api/admin/stats").set("Authorization", `Bearer ${adminToken}`);
    expect(after.body.data.artworks).toBe(artworksBefore + 1);

    // Visible to the public (no auth) in listing, featured filter, and search
    const list = await request(app).get("/api/artworks?search=Integration%20Flow");
    expect(list.body.data.map((a) => a.title)).toContain("Integration Flow Piece");
    const featured = await request(app).get("/api/artworks?featured=true");
    expect(featured.body.data.map((a) => a.title)).toContain("Integration Flow Piece");

    // Public detail includes joined artist
    const detail = await request(app).get("/api/artworks/integration-flow-piece");
    expect(detail.status).toBe(200);
    expect(detail.body.data.artistName).toBe("Test Artist");
    expect(detail.body.data.price).toBe(1200);

    // Appears on the artist's public page
    const artist = await request(app).get("/api/artists/test-artist");
    expect(artist.body.data.artworks.map((a) => a.title)).toContain("Integration Flow Piece");

    // Unpublish → disappears publicly but staff can still fetch by id
    const unpublished = await request(app)
      .patch(`/api/artworks/${created.body.data.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isPublished: false });
    expect(unpublished.status).toBe(200);

    const publicAfter = await request(app).get("/api/artworks/integration-flow-piece");
    expect(publicAfter.status).toBe(404);
    const staffById = await request(app)
      .get(`/api/artworks/${created.body.data.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(staffById.status).toBe(200);
  });

  it("filters by availability and rejects an invalid availability value", async () => {
    const sold = await request(app).get("/api/artworks?availability=SOLD");
    expect(sold.status).toBe(200);
    for (const a of sold.body.data) expect(a.availability).toBe("SOLD");

    const bad = await request(app).get("/api/artworks?availability=MAYBE");
    expect(bad.status).toBe(422);
  });

  it("refuses to create an artwork for an artist that does not exist", async () => {
    const res = await request(app)
      .post("/api/artworks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Orphan Piece",
        medium: "Oil",
        year: 2025,
        summary: "Should be rejected because the artist id does not exist.",
        description: "Foreign-key enforcement must stop artworks pointing at a missing artist.",
        coverImage: "https://example.com/x.jpg",
        artistId: "00000000-0000-4000-8000-000000000000",
      });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("REFERENCE_CONFLICT");
    // No stack trace / driver detail leaks to the client
    expect(JSON.stringify(res.body)).not.toMatch(/sqlite|FOREIGN KEY|node_modules|\.js:\d+|stack/i);
  });
});

describe("Integration: visitor enquiry reaches the admin inbox", () => {
  it("submit (public) → persisted → visible to admin → status workflow → dashboard count", async () => {
    const submit = await request(app).post("/api/contact").send({
      name: "Integration Visitor",
      email: "visitor@example.com",
      enquiryType: "Purchase enquiry",
      artworkOfInterest: "Integration Flow Piece",
      budgetRange: "$500–$2,500",
      message: "I would like to know whether this piece is still available.",
    });
    expect(submit.status).toBe(201);

    const inbox = await request(app).get("/api/contact?pageSize=50").set("Authorization", `Bearer ${adminToken}`);
    const mine = inbox.body.data.find((s) => s.email === "visitor@example.com");
    expect(mine).toBeTruthy();
    expect(mine.enquiryType).toBe("Purchase enquiry");
    expect(mine.artworkOfInterest).toBe("Integration Flow Piece");
    expect(mine.status).toBe("NEW");

    const stats = await request(app).get("/api/admin/stats").set("Authorization", `Bearer ${adminToken}`);
    expect(stats.body.data.newSubmissions).toBeGreaterThanOrEqual(1);

    const read = await request(app)
      .patch(`/api/contact/${mine.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "READ" });
    expect(read.body.data.status).toBe("READ");
  });

  it("rejects an invalid enquiry without persisting it", async () => {
    const res = await request(app).post("/api/contact").send({ name: "X", email: "bad", message: "short" });
    expect(res.status).toBe(422);
    const fields = res.body.error.details.map((d) => d.path);
    expect(fields).toEqual(expect.arrayContaining(["name", "email", "message"]));
  });
});

describe("Collections and offerings (public reads, protected writes)", () => {
  it("creates a collection, assigns an artwork, and lists it publicly", async () => {
    const col = await request(app)
      .post("/api/collections")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Test Series", description: "A collection created by the test suite.", coverImage: "https://example.com/c.jpg" });
    expect(col.status).toBe(201);

    const art = await request(app)
      .post("/api/artworks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Series Piece",
        medium: "Oil",
        year: 2025,
        summary: "A piece that belongs to the test series collection.",
        description: "Used to verify the collection to artwork relationship end to end.",
        coverImage: "https://example.com/s.jpg",
        artistId: seededIds.artistId,
        collectionId: col.body.data.id,
      });
    expect(art.status).toBe(201);

    const detail = await request(app).get("/api/collections/test-series");
    expect(detail.status).toBe(200);
    expect(detail.body.data.artworks.map((a) => a.title)).toEqual(["Series Piece"]);
    expect(detail.body.data.artworks[0].artistName).toBe("Test Artist");

    // Deleting the collection keeps the artwork, just detaches it
    const del = await request(app).delete(`/api/collections/${col.body.data.id}`).set("Authorization", `Bearer ${adminToken}`);
    expect(del.status).toBe(204);
    const stillThere = await request(app).get("/api/artworks/series-piece");
    expect(stillThere.status).toBe(200);
    expect(stillThere.body.data.collectionId).toBeNull();
  });

  it("blocks anonymous writes to offerings and collections", async () => {
    expect((await request(app).post("/api/offerings").send({ title: "x" })).status).toBe(401);
    expect((await request(app).post("/api/collections").send({ title: "x" })).status).toBe(401);
  });

  it("refuses to delete an artist who still has artworks", async () => {
    const res = await request(app).delete(`/api/artists/${seededIds.artistId}`).set("Authorization", `Bearer ${adminToken}`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("CONFLICT");
  });
});
