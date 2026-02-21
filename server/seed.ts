import pg from "pg";
import { scryptSync, randomBytes } from "crypto";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

async function seed() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  
  const existing = await pool.query("SELECT id FROM users WHERE username = 'admin'");
  if (existing.rows.length === 0) {
    await pool.query(
      "INSERT INTO users (id, username, password, role, status) VALUES (gen_random_uuid(), $1, $2, $3, $4)",
      ["admin", hashPassword("admin123"), "admin", "active"]
    );
    console.log("Admin user created (username: admin, password: admin123)");
  } else {
    console.log("Admin user already exists");
  }
  
  await pool.end();
}

seed().catch(console.error);
