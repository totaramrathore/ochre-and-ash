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

describe("Hero media API", () => {
  it("accepts the home_intro page key (the homepage's two philosophy panels)", async () => {
    const created = await request(app)
      .post("/api/hero-media")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ page: "home_intro", type: "IMAGE", url: "https://example.com/panel.jpg" });
    expect(created.status).toBe(201);

    const anonymous = await request(app).get("/api/hero-media?page=home_intro");
    expect(anonymous.status).toBe(200);
    expect(anonymous.body.data.map((m) => m.url)).toContain("https://example.com/panel.jpg");
  });

  it("hides an item from an anonymous caller as soon as it's set inactive, with no exceptions", async () => {
    const created = await request(app)
      .post("/api/hero-media")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ page: "home", type: "IMAGE", url: "https://example.com/toggle-me.jpg" });

    const beforeToggle = await request(app).get("/api/hero-media?page=home");
    expect(beforeToggle.body.data.map((m) => m.id)).toContain(created.body.data.id);

    await request(app)
      .patch(`/api/hero-media/${created.body.data.id}`)
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ isActive: false });

    const afterToggle = await request(app).get("/api/hero-media?page=home");
    expect(afterToggle.body.data.map((m) => m.id)).not.toContain(created.body.data.id);
  });

  it("requires a valid page key", async () => {
    const res = await request(app).get("/api/hero-media?page=not-a-real-page");
    expect(res.status).toBe(422);
  });

  it("returns an empty list for a page with no slides configured", async () => {
    const res = await request(app).get("/api/hero-media?page=contact");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("rejects creation with no auth", async () => {
    const res = await request(app).post("/api/hero-media").send({ page: "home", type: "IMAGE", url: "https://example.com/a.jpg" });
    expect(res.status).toBe(401);
  });

  it("rejects an invalid type", async () => {
    const res = await request(app)
      .post("/api/hero-media")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ page: "home", type: "GIF", url: "https://example.com/a.jpg" });
    expect(res.status).toBe(422);
  });

  it("allows an EDITOR to add slides for a page, in order", async () => {
    const first = await request(app)
      .post("/api/hero-media")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ page: "gallery", type: "IMAGE", url: "https://example.com/1.jpg", order: 0 });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/api/hero-media")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ page: "gallery", type: "VIDEO", url: "https://example.com/clip.mp4", order: 1 });
    expect(second.status).toBe(201);

    const list = await request(app).get("/api/hero-media?page=gallery");
    expect(list.body.data.map((m) => m.url)).toEqual(["https://example.com/1.jpg", "https://example.com/clip.mp4"]);
    expect(list.body.data[1].type).toBe("VIDEO");
  });

  it("hides inactive slides from the public but shows them to staff", async () => {
    const created = await request(app)
      .post("/api/hero-media")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ page: "about", type: "IMAGE", url: "https://example.com/draft.jpg", isActive: false });

    const publicView = await request(app).get("/api/hero-media?page=about");
    expect(publicView.body.data).toEqual([]);

    const staffView = await request(app).get("/api/hero-media?page=about").set("Authorization", `Bearer ${editorToken}`);
    expect(staffView.body.data.map((m) => m.id)).toContain(created.body.data.id);
  });

  it("allows toggling isActive and reordering via PATCH", async () => {
    const created = await request(app)
      .post("/api/hero-media")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ page: "artists", type: "IMAGE", url: "https://example.com/x.jpg", order: 0 });

    const patched = await request(app)
      .patch(`/api/hero-media/${created.body.data.id}`)
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ order: 5, isActive: false });
    expect(patched.status).toBe(200);
    expect(patched.body.data.order).toBe(5);
    expect(patched.body.data.isActive).toBe(false);
  });

  it("returns 404 when patching a slide that doesn't exist", async () => {
    const res = await request(app)
      .patch("/api/hero-media/00000000-0000-4000-8000-000000000000")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(res.status).toBe(404);
  });

  it("forbids an EDITOR from deleting a slide, but allows an ADMIN", async () => {
    const created = await request(app)
      .post("/api/hero-media")
      .set("Authorization", `Bearer ${editorToken}`)
      .send({ page: "collections", type: "IMAGE", url: "https://example.com/y.jpg" });

    const forbidden = await request(app)
      .delete(`/api/hero-media/${created.body.data.id}`)
      .set("Authorization", `Bearer ${editorToken}`);
    expect(forbidden.status).toBe(403);

    const allowed = await request(app)
      .delete(`/api/hero-media/${created.body.data.id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(allowed.status).toBe(204);
  });
});
