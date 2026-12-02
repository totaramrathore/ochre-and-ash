import { beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";

const TEST_DB = path.resolve("test.db");

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = `file:${TEST_DB}`;
process.env.DATABASE_AUTH_TOKEN = "";
process.env.JWT_SECRET = "test_secret_do_not_use_in_production_00000000";
process.env.CLIENT_URL = "http://localhost:5173";

for (const ext of ["", "-wal", "-shm"]) {
  if (fs.existsSync(TEST_DB + ext)) fs.rmSync(TEST_DB + ext);
}

const { migrate } = await import("drizzle-orm/libsql/migrator");
const { db, client } = await import("../src/db/client.js");
const { users, artists } = await import("../src/db/schema.js");
const { hashPassword } = await import("../src/utils/auth.js");
const { newId } = await import("../src/utils/helpers.js");

await migrate(db, { migrationsFolder: "./src/db/migrations" });

export const seededIds = {};

beforeAll(async () => {
  seededIds.adminId = newId();
  seededIds.editorId = newId();

  await db.insert(users).values([
    {
      id: seededIds.adminId,
      name: "Test Admin",
      email: "admin@test.local",
      passwordHash: await hashPassword("Password123!"),
      role: "ADMIN",
    },
    {
      id: seededIds.editorId,
      name: "Test Editor",
      email: "editor@test.local",
      passwordHash: await hashPassword("Password123!"),
      role: "EDITOR",
    },
  ]);

  seededIds.artistId = newId();
  await db.insert(artists).values({
    id: seededIds.artistId,
    slug: "test-artist",
    name: "Test Artist",
    bio: "An artist record used only to exercise the API in the automated test suite.",
    profileImage: "https://example.com/artist.jpg",
    isPublished: true,
  });
});

afterAll(async () => {
  await client.close();

  for (const ext of ["", "-wal", "-shm"]) {
    if (fs.existsSync(TEST_DB + ext)) fs.rmSync(TEST_DB + ext);
  }
});
