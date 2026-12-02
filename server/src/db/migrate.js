import "dotenv/config";
import { migrate } from "drizzle-orm/libsql/migrator";
import { db, client } from "./client.js";

try {
  console.log("Running database migrations...");

  await migrate(db, {
    migrationsFolder: "./src/db/migrations",
  });

  console.log("Migrations complete.");
} catch (error) {
  console.error("Database migration failed:", error);
  process.exitCode = 1;
} finally {
  client.close();
}
