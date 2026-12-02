import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { loginAs } from "./helpers.js";

const app = createApp();
let adminToken;

beforeAll(async () => {
  adminToken = await loginAs(app, "ADMIN");
});

describe("Contact submissions API", () => {
  it("rejects a submission missing required fields", async () => {
    const res = await request(app).post("/api/contact").send({ name: "A" });
    expect(res.status).toBe(422);
  });

  it("rejects an invalid email address", async () => {
    const res = await request(app)
      .post("/api/contact")
      .send({ name: "Jane Doe", email: "not-an-email", message: "This message is definitely long enough." });
    expect(res.status).toBe(422);
  });

  it("accepts a valid submission", async () => {
    const res = await request(app).post("/api/contact").send({
      name: "Jane Doe",
      email: "jane@example.com",
      enquiryType: "Purchase enquiry", artworkOfInterest: "Morning Light, Kitchen Window", message: "Is this piece still available for purchase?",
    });
    expect(res.status).toBe(201);
    expect(res.body.data.message).toMatch(/thank you/i);
  });

  it("silently accepts (but does not persist) a honeypot-triggered submission", async () => {
    const before = await request(app).get("/api/contact").set("Authorization", `Bearer ${adminToken}`);
    const totalBefore = before.body.meta.total;

    const res = await request(app).post("/api/contact").send({
      name: "Bot",
      email: "bot@example.com",
      message: "This is an automated spam message from a bot.",
      website: "http://spam.example.com",
    });
    expect(res.status).toBe(201);

    const after = await request(app).get("/api/contact").set("Authorization", `Bearer ${adminToken}`);
    expect(after.body.meta.total).toBe(totalBefore);
  });

  it("blocks anonymous access to the submissions list", async () => {
    const res = await request(app).get("/api/contact");
    expect(res.status).toBe(401);
  });

  it("allows an admin to list and update submission status", async () => {
    const list = await request(app).get("/api/contact").set("Authorization", `Bearer ${adminToken}`);
    expect(list.status).toBe(200);
    const first = list.body.data[0];

    const update = await request(app)
      .patch(`/api/contact/${first.id}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "READ" });
    expect(update.status).toBe(200);
    expect(update.body.data.status).toBe("READ");
  });
});
