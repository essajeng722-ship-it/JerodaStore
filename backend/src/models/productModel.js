// The model is the ONLY place that talks to the database about products.
const pool = require("../config/db");

// The columns we send back to the client.
// "AS" renames snake_case database columns to camelCase for the front end.
// image_data is left out on purpose: images can be big, so they have their own endpoint.
const COLUMNS = `
  id, name, description, brand, price, category,
  release_date AS "releaseDate", available, quantity,
  image_name AS "imageName", image_type AS "imageType"
`;

async function getAll() {
  const result = await pool.query(`SELECT ${COLUMNS} FROM "Products" ORDER BY id`);
  return result.rows;
}

async function search(keyword) {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM "Products"
     WHERE name ILIKE $1 OR description ILIKE $1 OR brand ILIKE $1 OR category ILIKE $1
     ORDER BY id`,
    [`%${keyword}%`] // % means "anything", so this finds the keyword anywhere in the text
  );
  return result.rows;
}

async function getById(id) {
  const result = await pool.query(`SELECT ${COLUMNS} FROM "Products" WHERE id = $1`, [id]);
  return result.rows[0];
}

async function create(p, image) {
  const result = await pool.query(
    `INSERT INTO "Products"
       (name, description, brand, price, category, release_date, available, quantity,
        image_name, image_type, image_data)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING ${COLUMNS}`,
    [
      p.name, p.description, p.brand, p.price, p.category,
      p.releaseDate || null, p.available, p.quantity,
      image ? image.originalname : null,
      image ? image.mimetype : null,
      image ? image.buffer : null,
    ]
  );
  return result.rows[0];
}

async function update(id, p, image) {
  // COALESCE(new, old) means: use the new value, but if it is NULL keep the old one.
  // That is how we keep the old image when no new image is uploaded.
  const result = await pool.query(
    `UPDATE "Products" SET
       name = $1, description = $2, brand = $3, price = $4, category = $5,
       release_date = $6, available = $7, quantity = $8,
       image_name = COALESCE($9, image_name),
       image_type = COALESCE($10, image_type),
       image_data = COALESCE($11, image_data)
     WHERE id = $12
     RETURNING ${COLUMNS}`,
    [
      p.name, p.description, p.brand, p.price, p.category,
      p.releaseDate || null, p.available, p.quantity,
      image ? image.originalname : null,
      image ? image.mimetype : null,
      image ? image.buffer : null,
      id,
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  const result = await pool.query('DELETE FROM "Products" WHERE id = $1', [id]);
  return result.rowCount > 0; // true if something was deleted
}

async function getImage(id) {
  const result = await pool.query(
    `SELECT image_type, image_data FROM "Products" WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

module.exports = { getAll, search, getById, create, update, remove, getImage };
