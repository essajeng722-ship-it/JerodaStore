// The model is the ONLY place that talks to the database about users.
const pool = require("../config/db");

async function findByUsername(username) {
  const result = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
  return result.rows[0]; // undefined if not found
}

async function createUser(username, passwordHash, role = "user") {
  const result = await pool.query(
    "INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id, username, role",
    [username, passwordHash, role]
  );
  return result.rows[0];
}

module.exports = { findByUsername, createUser };
