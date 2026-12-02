import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import fs from "node:fs";
import path from "node:path";
import { createApp } from "../src/app.js";
import { loginAs } from "./helpers.js";

const app = createApp();
let editorToken;
const uploaded = [];

// Smallest valid 1x1 PNG
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64"
);

beforeAll(async () => {
  editorToken = await loginAs(app, "EDITOR");
});

afterAll(() => {
  for (const file of uploaded) {
    const target = path.resolve("uploads", path.basename(file));
    if (fs.existsSync(target)) fs.rmSync(target);
  }
});

describe("POST /api/uploads", () => {
  it("rejects unauthenticated uploads", async () => {
    const res = await request(app).post("/api/uploads").attach("image", PNG, { filename: "a.png", contentType: "image/png" });
    expect(res.status).toBe(401);
  });

  it("accepts a PNG from staff and stores it under a server-generated name", async () => {
    const res = await request(app)
      .post("/api/uploads")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", PNG, { filename: "../../evil name.png", contentType: "image/png" });

    expect(res.status).toBe(201);
    expect(res.body.data.url).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);
    expect(res.body.data.url).not.toContain("evil");
    uploaded.push(res.body.data.url);

    const fetched = await request(app).get(res.body.data.url);
    expect(fetched.status).toBe(200);
    expect(fetched.headers["content-type"]).toMatch(/image\/png/);
  });

  it("rejects non-image content types (e.g. an HTML/script upload)", async () => {
    const res = await request(app)
      .post("/api/uploads")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", Buffer.from("<script>alert(1)</script>"), { filename: "x.html", contentType: "text/html" });
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  it("rejects an executable disguised with an image extension but a non-image type", async () => {
    const res = await request(app)
      .post("/api/uploads")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", Buffer.from("MZ..."), { filename: "shell.png", contentType: "application/x-msdownload" });
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  it("rejects files larger than 5MB", async () => {
    const big = Buffer.alloc(5 * 1024 * 1024 + 10, 0);
    const res = await request(app)
      .post("/api/uploads")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", big, { filename: "big.png", contentType: "image/png" });
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });

  it("returns 400 when no file is attached", async () => {
    const res = await request(app).post("/api/uploads").set("Authorization", `Bearer ${editorToken}`);
    expect(res.status).toBe(400);
  });
});

describe("POST /api/uploads/media (images + video, for hero backgrounds)", () => {
  it("rejects unauthenticated uploads", async () => {
    const res = await request(app).post("/api/uploads/media").attach("image", PNG, { filename: "a.png", contentType: "image/png" });
    expect(res.status).toBe(401);
  });

  it("still accepts a plain image", async () => {
    const res = await request(app)
      .post("/api/uploads/media")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", PNG, { filename: "a.png", contentType: "image/png" });
    expect(res.status).toBe(201);
    expect(res.body.data.url).toMatch(/\.png$/);
    uploaded.push(res.body.data.url);
  });

  it("accepts an MP4 video and stores it with a server-generated name", async () => {
    const res = await request(app)
      .post("/api/uploads/media")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", Buffer.from("fake mp4 bytes"), { filename: "clip.mp4", contentType: "video/mp4" });
    expect(res.status).toBe(201);
    expect(res.body.data.url).toMatch(/^\/uploads\/[0-9a-f-]{36}\.mp4$/);
    expect(res.body.data.mimeType).toBe("video/mp4");
    uploaded.push(res.body.data.url);
  });

  it("accepts a WebM video", async () => {
    const res = await request(app)
      .post("/api/uploads/media")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", Buffer.from("fake webm bytes"), { filename: "clip.webm", contentType: "video/webm" });
    expect(res.status).toBe(201);
    expect(res.body.data.url).toMatch(/\.webm$/);
    uploaded.push(res.body.data.url);
  });

  it("still rejects non-media content types", async () => {
    const res = await request(app)
      .post("/api/uploads/media")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", Buffer.from("<script>alert(1)</script>"), { filename: "x.html", contentType: "text/html" });
    expect(res.status).toBe(400);
  });

  it("the plain /uploads endpoint still rejects video (unchanged behavior)", async () => {
    const res = await request(app)
      .post("/api/uploads")
      .set("Authorization", `Bearer ${editorToken}`)
      .attach("image", Buffer.from("fake mp4 bytes"), { filename: "clip.mp4", contentType: "video/mp4" });
    expect(res.status).toBe(400);
  });
});
