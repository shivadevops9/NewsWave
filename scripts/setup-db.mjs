/**
 * Creates all NewsWave tables in Neon via HTTP (works through firewalls).
 * Run: node scripts/setup-db.mjs
 */
import { readFileSync } from "fs";
import { config } from "dotenv";

config({ path: ".env.local" });
config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("❌ DATABASE_URL not set in .env.local");
  process.exit(1);
}

// Use @neondatabase/serverless which connects over HTTPS (port 443)
const { neon } = await import("@neondatabase/serverless");
const sql = neon(connectionString);

const TABLES = [
  `CREATE TABLE IF NOT EXISTS "User" (
    "id"            TEXT NOT NULL PRIMARY KEY,
    "name"          TEXT,
    "email"         TEXT UNIQUE,
    "emailVerified" TIMESTAMPTZ,
    "image"         TEXT,
    "age"           INTEGER,
    "onboarded"     BOOLEAN NOT NULL DEFAULT false,
    "createdAt"     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt"     TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS "Account" (
    "id"                TEXT NOT NULL PRIMARY KEY,
    "userId"            TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "type"              TEXT NOT NULL,
    "provider"          TEXT NOT NULL,
    "providerAccountId" TEXT NOT NULL,
    "refresh_token"     TEXT,
    "access_token"      TEXT,
    "expires_at"        INTEGER,
    "token_type"        TEXT,
    "scope"             TEXT,
    "id_token"          TEXT,
    "session_state"     TEXT,
    UNIQUE ("provider", "providerAccountId")
  )`,
  `CREATE TABLE IF NOT EXISTS "Session" (
    "id"           TEXT NOT NULL PRIMARY KEY,
    "sessionToken" TEXT NOT NULL UNIQUE,
    "userId"       TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "expires"      TIMESTAMPTZ NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "VerificationToken" (
    "identifier" TEXT NOT NULL,
    "token"      TEXT NOT NULL UNIQUE,
    "expires"    TIMESTAMPTZ NOT NULL,
    UNIQUE ("identifier", "token")
  )`,
  `CREATE TABLE IF NOT EXISTS "UserInterest" (
    "id"        TEXT NOT NULL PRIMARY KEY,
    "userId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "category"  TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE ("userId", "category")
  )`,
  `CREATE TABLE IF NOT EXISTS "Bookmark" (
    "id"        TEXT NOT NULL PRIMARY KEY,
    "userId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "articleId" TEXT NOT NULL,
    "title"     TEXT NOT NULL,
    "url"       TEXT NOT NULL,
    "imageUrl"  TEXT,
    "source"    TEXT NOT NULL,
    "category"  TEXT NOT NULL,
    "savedAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE ("userId", "articleId")
  )`,
  `CREATE TABLE IF NOT EXISTS "ReadHistory" (
    "id"        TEXT NOT NULL PRIMARY KEY,
    "userId"    TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,
    "articleId" TEXT NOT NULL,
    "readAt"    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE ("userId", "articleId")
  )`,
];

const host = connectionString.split("@")[1]?.split("/")[0] ?? "unknown";
console.log("🔌 Connecting to Neon via HTTPS...");
console.log(`   Host: ${host}`);

const TABLE_NAMES = ["User", "Account", "Session", "VerificationToken", "UserInterest", "Bookmark", "ReadHistory"];

try {
  for (let i = 0; i < TABLES.length; i++) {
    process.stdout.write(`  Creating "${TABLE_NAMES[i]}"... `);
    await sql.query(TABLES[i]);
    console.log("✅");
  }

  console.log("\n✅ All tables created successfully!");
  console.log("🚀 Database is ready. Now set up Google OAuth and add credentials to .env.local\n");
} catch (err) {
  console.error("\n❌ Error:", err.message);
  process.exit(1);
}
