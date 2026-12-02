// Production boot step:
// 1. Initialise a local SQLite database from the packaged snapshot when used.
// 2. Copy packaged artwork images into UPLOADS_DIR without overwriting files.
// 3. Apply pending migrations to the configured libSQL database.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const databaseUrl = process.env.DATABASE_URL || "file:./dev.db";
const uploadsDir = path.resolve(process.env.UPLOADS_DIR || "uploads");

fs.mkdirSync(uploadsDir, { recursive: true });

if (databaseUrl.startsWith("file:")) {
  const dbPath = path.resolve(databaseUrl.slice("file:".length));
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const snapshot = path.join(root, "database", "ochre_ash.db");

  if (!fs.existsSync(dbPath) || fs.statSync(dbPath).size === 0) {
    if (fs.existsSync(snapshot)) {
      fs.copyFileSync(snapshot, dbPath);
      console.log(`[bootstrap] Initialised ${dbPath} from packaged snapshot.`);
    } else {
      console.log("[bootstrap] No snapshot found; migrations will create an empty database.");
    }
  } else {
    console.log(`[bootstrap] Existing local database found at ${dbPath}; leaving data untouched.`);
  }
} else {
  console.log("[bootstrap] Remote libSQL database configured; skipping local snapshot initialisation.");
}

function copyMissing(src, dest) {
  let copied = 0;

  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      fs.mkdirSync(to, { recursive: true });
      copied += copyMissing(from, to);
    } else if (!fs.existsSync(to)) {
      fs.copyFileSync(from, to);
      copied += 1;
    }
  }

  return copied;
}

const seedUploads = path.join(root, "seed-uploads");

if (fs.existsSync(seedUploads)) {
  const copied = copyMissing(seedUploads, uploadsDir);
  console.log(`[bootstrap] Copied ${copied} packaged image file(s) into ${uploadsDir}.`);
}

const { migrate } = await import("drizzle-orm/libsql/migrator");
const { db, client } = await import("../db/client.js");

try {
  console.log("[bootstrap] Applying database migrations...");

  await migrate(db, {
    migrationsFolder: path.join(root, "src/db/migrations"),
  });

  console.log("[bootstrap] Migrations up to date.");
} catch (error) {
  console.error("[bootstrap] Database migration failed:", error);
  process.exitCode = 1;
} finally {
  await client.close();
}
