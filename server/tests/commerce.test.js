import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { db } from "../src/db/client.js";
import { artworks } from "../src/db/schema.js";
import { eq } from "drizzle-orm";
import { newId } from "../src/utils/helpers.js";
import { seededIds } from "./setup.js";
import { loginAs } from "./helpers.js";

const app = createApp();
const ids = {};

const SHIP = {
  customerName: "Jane Buyer",
  customerEmail: "jane@example.com",
  customerPhone: "+1 555 0100",
  shippingAddress: "1 Gallery Road",
  shippingCity: "Providence",
  shippingPostalCode: "02903",
  shippingCountry: "USA",
};

async function register(email, name = "Test Customer") {
  const res = await request(app).post("/api/auth/register").send({ name, email, password: "Passw0rdOK" });
  return res;
}
const auth = (token) => ({ Authorization: `Bearer ${token}` });

async function makeArtwork(over = {}) {
  const id = newId();
  await db.insert(artworks).values({
    id,
    slug: `art-${id.slice(0, 8)}`,
    title: over.title ?? `Piece ${id.slice(0, 4)}`,
    medium: "Oil on canvas",
    year: 2024,
    price: 1000,
    stock: 1,
    availability: "AVAILABLE",
    summary: "A summary long enough.",
    description: "A description that is long enough to pass.",
    coverImage: "https://example.com/a.jpg",
    artistId: seededIds.artistId,
    ...over,
  });
  return id;
}

describe("customer registration and auth", () => {
  it("registers a customer, hashes the password and returns a token", async () => {
    const res = await register("reg1@example.com");
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe("CUSTOMER");
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|Passw0rdOK/);

    const { db } = await import("../src/db/client.js");
    const { users } = await import("../src/db/schema.js");
    const { eq } = await import("drizzle-orm");
    const [row] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, "reg1@example.com"));

    expect(row.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(row.passwordHash).not.toContain("Passw0rdOK");
  });

  it("rejects duplicate emails, weak passwords, and ignores a requested role", async () => {
    expect((await register("reg1@example.com")).status).toBe(409);
    const weak = await request(app).post("/api/auth/register").send({ name: "Weak", email: "weak@example.com", password: "short" });
    expect(weak.status).toBe(422);
    const sneaky = await request(app)
      .post("/api/auth/register")
      .send({ name: "Sneaky", email: "sneaky@example.com", password: "Passw0rdOK", role: "ADMIN" });
    expect(sneaky.status).toBe(201);
    expect(sneaky.body.data.user.role).toBe("CUSTOMER");
  });

  it("lets the new customer log in", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "reg1@example.com", password: "Passw0rdOK" });
    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe("CUSTOMER");
  });

  it("protects cart, orders and admin endpoints", async () => {
    expect((await request(app).get("/api/cart")).status).toBe(401);
    expect((await request(app).get("/api/orders")).status).toBe(401);
    expect((await request(app).post("/api/orders").send(SHIP)).status).toBe(401);
    expect((await request(app).get("/api/admin/orders")).status).toBe(401);

    const customer = (await register("reg2@example.com")).body.data.token;
    expect((await request(app).get("/api/admin/orders").set(auth(customer))).status).toBe(403);
    expect((await request(app).get("/api/admin/stats").set(auth(customer))).status).toBe(403);
    expect((await request(app).post("/api/artworks").set(auth(customer)).send({})).status).toBe(403);
    const editor = await loginAs(app, "EDITOR");
    expect((await request(app).get("/api/admin/orders").set(auth(editor))).status).toBe(403);
  });
});

describe("cart", () => {
  let token, artA, artB, artSold, artNfs, cartItemId;
  beforeAll(async () => {
    token = (await register("cart@example.com")).body.data.token;
    artA = await makeArtwork({ price: 500, stock: 3 });
    artB = await makeArtwork({ price: 1200, stock: 1 });
    artSold = await makeArtwork({ availability: "SOLD", stock: 0 });
    artNfs = await makeArtwork({ availability: "NOT_FOR_SALE", price: null });
  });

  it("adds, merges quantities and totals correctly", async () => {
    let res = await request(app).post("/api/cart/items").set(auth(token)).send({ artworkId: artA, quantity: 1 });
    expect(res.status).toBe(201);
    res = await request(app).post("/api/cart/items").set(auth(token)).send({ artworkId: artA, quantity: 1 });
    expect(res.body.data.items).toHaveLength(1);
    expect(res.body.data.items[0].quantity).toBe(2);
    cartItemId = res.body.data.items[0].id;
    res = await request(app).post("/api/cart/items").set(auth(token)).send({ artworkId: artB });
    expect(res.body.data.subtotal).toBe(500 * 2 + 1200);
    expect(res.body.data.itemCount).toBe(3);
  });

  it("refuses sold, not-for-sale and over-stock items", async () => {
    expect((await request(app).post("/api/cart/items").set(auth(token)).send({ artworkId: artSold })).status).toBe(409);
    expect((await request(app).post("/api/cart/items").set(auth(token)).send({ artworkId: artNfs })).status).toBe(409);
    expect((await request(app).post("/api/cart/items").set(auth(token)).send({ artworkId: artB })).status).toBe(409);
    expect((await request(app).patch(`/api/cart/items/${cartItemId}`).set(auth(token)).send({ quantity: 4 })).status).toBe(409);
  });

  it("updates quantity and removes items", async () => {
    let res = await request(app).patch(`/api/cart/items/${cartItemId}`).set(auth(token)).send({ quantity: 3 });
    expect(res.status).toBe(200);
    expect(res.body.data.subtotal).toBe(500 * 3 + 1200);
    res = await request(app).delete(`/api/cart/items/${cartItemId}`).set(auth(token));
    expect(res.body.data.items).toHaveLength(1);
    expect((await request(app).delete(`/api/cart/items/${cartItemId}`).set(auth(token))).status).toBe(404);
  });

  it("keeps carts private per user", async () => {
    const other = (await register("cart-other@example.com")).body.data.token;
    expect((await request(app).get("/api/cart").set(auth(other))).body.data.items).toHaveLength(0);
    const mine = (await request(app).get("/api/cart").set(auth(token))).body.data.items[0].id;
    expect((await request(app).delete(`/api/cart/items/${mine}`).set(auth(other))).status).toBe(404);
  });
});

describe("checkout, inventory and orders", () => {
  let token, admin;
  beforeAll(async () => {
    token = (await register("buyer@example.com")).body.data.token;
    admin = await loginAs(app, "ADMIN");
  });

  it("rejects an empty cart and invalid details", async () => {
    expect((await request(app).post("/api/orders").set(auth(token)).send(SHIP)).status).toBe(400);
    const bad = await request(app).post("/api/orders").set(auth(token)).send({ ...SHIP, customerEmail: "nope" });
    expect(bad.status).toBe(422);
  });

  it("places an order with server-side pricing, saves it, empties the cart and marks the work sold", async () => {
    ids.single = await makeArtwork({ price: 2000, stock: 1 });
    ids.multi = await makeArtwork({ price: 300, stock: 5 });
    await request(app).post("/api/cart/items").set(auth(token)).send({ artworkId: ids.single });
    await request(app).post("/api/cart/items").set(auth(token)).send({ artworkId: ids.multi, quantity: 2 });

    // A tampered client "price"/"total" must be ignored.
    const res = await request(app).post("/api/orders").set(auth(token)).send({ ...SHIP, total: 1, subtotal: 1, items: [{ price: 1 }] });
    expect(res.status).toBe(201);
    const order = res.body.data;
    expect(order.orderNumber).toMatch(/^OA-\d{8}-[A-Z0-9]{5}$/);
    expect(order.status).toBe("PENDING");
    expect(order.paymentMethod).toBe("COD");
    expect(order.subtotal).toBe(2000 + 600);
    expect(order.total).toBe(2600);
    expect(order.items).toHaveLength(2);
    expect(order.items.find((i) => i.quantity === 2).lineTotal).toBe(600);
    ids.order = order.id;

    expect((await request(app).get("/api/cart").set(auth(token))).body.data.items).toHaveLength(0);

    const [single] = await db.select().from(artworks).where(eq(artworks.id, ids.single));
    expect(single.stock).toBe(0);
    expect(single.availability).toBe("SOLD");
    const [multi] = await db.select().from(artworks).where(eq(artworks.id, ids.multi));
    expect(multi.stock).toBe(3);
    expect(multi.availability).toBe("AVAILABLE");
  });

  it("prevents ordering an artwork that has just sold", async () => {
    const other = (await register("late@example.com")).body.data.token;
    // Cart was filled before the sale: simulate by inserting directly.
    const { cartItems, users } = await import("../src/db/schema.js");
    const { db } = await import("../src/db/client.js");
    const { eq } = await import("drizzle-orm");
    const [u] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, "late@example.com"));
    await db.insert(cartItems).values({ id: newId(), userId: u.id, artworkId: ids.single, quantity: 1 });
    const cart = await request(app).get("/api/cart").set(auth(other));
    expect(cart.body.data.hasProblems).toBe(true);
    expect(cart.body.data.items[0].problem).toMatch(/sold/i);
    const res = await request(app).post("/api/orders").set(auth(other)).send(SHIP);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("CART_UNAVAILABLE");
  });

  it("only one of two simultaneous buyers gets the last piece", async () => {
    const last = await makeArtwork({ price: 700, stock: 1 });
    const t1 = (await register("race1@example.com")).body.data.token;
    const t2 = (await register("race2@example.com")).body.data.token;
    await request(app).post("/api/cart/items").set(auth(t1)).send({ artworkId: last });
    await request(app).post("/api/cart/items").set(auth(t2)).send({ artworkId: last });
    const [a, b] = await Promise.all([
      request(app).post("/api/orders").set(auth(t1)).send(SHIP),
      request(app).post("/api/orders").set(auth(t2)).send(SHIP),
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    const [row] = await db.select().from(artworks).where(eq(artworks.id, last));
    expect(row.stock).toBe(0);
  });

  it("shows order history only to its owner", async () => {
    const list = await request(app).get("/api/orders").set(auth(token));
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBeGreaterThanOrEqual(1);
    expect((await request(app).get(`/api/orders/${ids.order}`).set(auth(token))).status).toBe(200);
    const stranger = (await register("stranger@example.com")).body.data.token;
    expect((await request(app).get(`/api/orders/${ids.order}`).set(auth(stranger))).status).toBe(404);
    expect((await request(app).get("/api/orders").set(auth(stranger))).body.data).toHaveLength(0);
  });

  it("lets admin list, search, filter and view orders", async () => {
    let res = await request(app).get("/api/admin/orders").set(auth(admin));
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
    res = await request(app).get("/api/admin/orders?status=PENDING&search=Jane").set(auth(admin));
    expect(res.body.data.some((o) => o.id === ids.order)).toBe(true);
    res = await request(app).get(`/api/admin/orders/${ids.order}`).set(auth(admin));
    expect(res.body.data.items).toHaveLength(2);
    const stats = await request(app).get("/api/admin/stats").set(auth(admin));
    expect(stats.body.data.orders).toBeGreaterThanOrEqual(1);
    expect(stats.body.data.revenue).toBeGreaterThanOrEqual(2600);
  });

  it("enforces valid status transitions", async () => {
    const patch = (status) => request(app).patch(`/api/admin/orders/${ids.order}/status`).set(auth(admin)).send({ status });
    expect((await patch("DELIVERED")).status).toBe(409);
    expect((await patch("CONFIRMED")).body.data.status).toBe("CONFIRMED");
    expect((await patch("SHIPPED")).body.data.status).toBe("SHIPPED");
    expect((await patch("PENDING")).status).toBe(409);
    expect((await patch("DELIVERED")).body.data.status).toBe("DELIVERED");
    expect((await patch("CANCELLED")).status).toBe(409);
    expect((await patch("NONSENSE")).status).toBe(422);
  });

  it("cancelling returns stock; customers can cancel only pending orders; delete rules apply", async () => {
    const art = await makeArtwork({ price: 400, stock: 1 });
    const t = (await register("canceller@example.com")).body.data.token;
    await request(app).post("/api/cart/items").set(auth(t)).send({ artworkId: art });
    const order = (await request(app).post("/api/orders").set(auth(t)).send(SHIP)).body.data;
    expect((await db.select().from(artworks).where(eq(artworks.id, art)))[0].availability).toBe("SOLD");

    // admin cannot delete a live order
    expect((await request(app).delete(`/api/admin/orders/${order.id}`).set(auth(admin))).status).toBe(409);

    const cancelled = await request(app).post(`/api/orders/${order.id}/cancel`).set(auth(t));
    expect(cancelled.body.data.status).toBe("CANCELLED");
    const [restored] = await db.select().from(artworks).where(eq(artworks.id, art));
    expect(restored.stock).toBe(1);
    expect(restored.availability).toBe("AVAILABLE");
    expect((await request(app).post(`/api/orders/${order.id}/cancel`).set(auth(t))).status).toBe(409);

    // delivered/shipped orders cannot be cancelled by the customer
    expect((await request(app).post(`/api/orders/${ids.order}/cancel`).set(auth(token))).status).toBe(409);

    expect((await request(app).delete(`/api/admin/orders/${order.id}`).set(auth(admin))).status).toBe(204);
    expect((await request(app).get(`/api/admin/orders/${order.id}`).set(auth(admin))).status).toBe(404);
  });

  it("keeps stock and availability consistent when admin edits them", async () => {
    const art = await makeArtwork({ price: 100, stock: 2 });
    let res = await request(app).patch(`/api/artworks/${art}`).set(auth(admin)).send({ stock: 0 });
    expect(res.body.data.availability).toBe("SOLD");
    res = await request(app).patch(`/api/artworks/${art}`).set(auth(admin)).send({ stock: 4 });
    expect(res.body.data.availability).toBe("AVAILABLE");
    res = await request(app).patch(`/api/artworks/${art}`).set(auth(admin)).send({ availability: "SOLD" });
    expect(res.body.data.stock).toBe(0);
  });
});
