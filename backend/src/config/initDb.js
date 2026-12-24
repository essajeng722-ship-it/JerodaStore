// Runs once when the server starts:
// 1. creates the tables if they don't exist (an existing "Products" table is left untouched)
// 2. creates the first admin account if there is no admin yet
const bcrypt = require("bcryptjs");
const pool = require("./db");

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      username      TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'user'   -- 'admin' or 'user'
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS "Products" (
      id           BIGSERIAL PRIMARY KEY,
      name         TEXT NOT NULL,
      description  TEXT,
      brand        TEXT,
      price        NUMERIC(10, 2) NOT NULL DEFAULT 0,
      category     TEXT,
      release_date DATE,
      available    BOOLEAN NOT NULL DEFAULT true,
      quantity     INTEGER NOT NULL DEFAULT 0,
      image_name   TEXT,
      image_type   TEXT,
      image_data   BYTEA
    )
  `);

  // Create the first admin if none exists
  const admins = await pool.query("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
  if (admins.rows.length === 0) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD || "admin12345";
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (username, password_hash, role) VALUES ($1, $2, 'admin')",
      [username, hash]
    );
    console.log(`Admin account created: "${username}"`);
  }
}

module.exports = initDb;
