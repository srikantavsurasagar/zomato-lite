/**
 * npm run db:setup
 *
 * Reads db/schema.sql and db/seed.sql and sends them to Neon.
 *
 * It starts by dropping (deleting) both tables. That is destructive on purpose:
 * this is a teaching project, so you can re-run setup as often as you like and
 * always land back on the same three seed reviews. It also guarantees the
 * restaurant gets id 1, which the seed file relies on.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { neon } from "@neondatabase/serverless";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("DATABASE_URL is missing. Put it in .env.local and try again.");
  process.exit(1);
}

const sql = neon(databaseUrl);

// The Neon HTTP driver runs one statement per call, so we split the .sql files
// on semicolons. Safe here because none of our SQL contains a semicolon inside
// a string. Blocks that are only comments are skipped.
async function runSqlFile(file) {
  const text = await readFile(join(process.cwd(), file), "utf8");

  const statements = text
    .split(/;\s*(?:\r?\n|$)/)
    .filter((block) => block.replace(/--.*$/gm, "").trim().length > 0);

  for (const statement of statements) {
    await sql.query(statement);
  }

  console.log(`  applied ${statements.length} statement(s) from ${file}`);
}

console.log("Resetting tables...");
await sql`DROP TABLE IF EXISTS reviews`;
await sql`DROP TABLE IF EXISTS restaurants`;

console.log("Applying schema...");
await runSqlFile("db/schema.sql");

console.log("Seeding...");
await runSqlFile("db/seed.sql");

const restaurants = await sql`
  SELECT id, name, cuisine, area
  FROM restaurants
  ORDER BY id
`;

const reviews = await sql`
  SELECT id, restaurant_id, rating, comment, created_at
  FROM reviews
  ORDER BY created_at
`;

console.log("\nrestaurants");
console.table(restaurants);

console.log("reviews");
console.table(reviews);
