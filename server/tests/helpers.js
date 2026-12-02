import request from "supertest";

export async function loginAs(app, role) {
  const email = role === "ADMIN" ? "admin@test.local" : "editor@test.local";
  const res = await request(app).post("/api/auth/login").send({ email, password: "Password123!" });
  return res.body.data.token;
}
