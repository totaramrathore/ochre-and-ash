import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { loginAs } from "./helpers.js";

const app = createApp();
let adminToken;
let editorToken;

beforeAll(async () => {
  adminToken = await loginAs(app, "ADMIN");
  editorToken = await loginAs(app, "EDITOR");
});

describe("Artists API", () => {
  it("lists published artists publicly with no auth", async () => {
    const res = await request(app).get("/api/artists");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it("rejects artist creation with no auth", async () => {
    const res = await request(app).post("/api/artists").send({ name: "Should Fail" });
    expect(res.status).toBe(401);
  });

  it("rejects artist creation with a bio that is too short", async () => {
    const res = await request(app)
      .post("/api/artists")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ name: "New Artist", bio: "Too short.", profileImage: "https://example.com/a.jpg" });
    expect(res.status).toBe(422);
  });

  it("allows an EDITOR to create an artist and retrieve it by slug", async () => {
    const create = await request(app)
      .post("/api/artists")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({
        name: "Automated Test Artist",
        bio: "A biography long enough to pass validation, written purely for the automated test suite.",
        profileImage: "https://example.com/artist.jpg",
      });
    expect(create.status).toBe(201);
    expect(create.body.data.slug).toBe("automated-test-artist");

    const detail = await request(app).get("/api/artists/automated-test-artist");
    expect(detail.status).toBe(200);
    expect(detail.body.data.artworks).toEqual([]);

    // Only ADMIN may delete
    const forbidden = await request(app)
      .delete(`/api/artists/${create.body.data.id}`)
      .set("Authorization", `Bearer ${editorToken}`);
    expect(forbidden.status).toBe(403);

    const deleted = await request(app)
      .delete(`/api/artists/${create.body.data.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deleted.status).toBe(204);
  });

  it("returns 404 for an artist that does not exist", async () => {
    const res = await request(app).get("/api/artists/does-not-exist");
    expect(res.status).toBe(404);
  });
});
