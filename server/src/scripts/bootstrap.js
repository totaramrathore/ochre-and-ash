// Production boot step (run before the server by `npm run start:prod`).
//
//  1. If the SQLite file doesn't exist yet (first boot on a fresh persistent
//     disk), seed it from the packaged snapshot in database/ochre_ash.db —
//     the original gallery content plus demo accounts.
//  2. Copy the packaged artwork/hero images (seed-uploads/) into UPLOADS_DIR,
//     never overwriting anything already there (admin uploads are safe).
//  3. Apply any pending migrations.
//
// Everything is idempotent: restarts and redeploys never touch existing data.
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dbPath = path.resolve((process.env.DATABASE_URL || "file:./dev.db").replace(/^file:/, ""));
const uploadsDir = path.resolve(process.env.UPLOADS_DIR || "uploads");

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });

const snapshot = path.join(root, "database", "ochre_ash.db");
if (!fs.existsSync(dbPath) || fs.statSync(dbPath).size === 0) {
  if (fs.existsSync(snapshot)) {
    fs.copyFileSync(snapshot, dbPath);
    console.log(`[bootstrap] Initialised ${dbPath} from packaged snapshot.`);
  } else {
    console.log("[bootstrap] No snapshot found; migrations will create an empty database.");
  }
} else {
  console.log(`[bootstrap] Existing database found at ${dbPath}; leaving data untouched.`);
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
  const n = copyMissing(seedUploads, uploadsDir);
  console.log(`[bootstrap] Copied ${n} packaged image file(s) into ${uploadsDir}.`);
}

// Import after the file is in place: db/client opens the database on import.
const { migrate } = await import("drizzle-orm/better-sqlite3/migrator");
const { db, sqlite } = await import("../db/client.js");
migrate(db, { migrationsFolder: path.join(root, "src/db/migrations") });
sqlite.close();
console.log("[bootstrap] Migrations up to date.");
