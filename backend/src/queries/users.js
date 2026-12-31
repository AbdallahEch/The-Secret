import pool from '../db.js';

// Includes password_hash for checking logins. Never send this whole object to the frontend.
export async function findUserByEmail(email) {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
}

export async function createUser({ name, familyName, streetAddress, city, phoneNumber, email, passwordHash }) {
  const result = await pool.query(
    `INSERT INTO users (name, family_name, street_address, city, phone_number, email, password_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, email`,
    [name, familyName, streetAddress, city, phoneNumber, email, passwordHash]
  );
  return result.rows[0];
}

export async function findUserById(id) {
  const result = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [id]);
  return result.rows[0];
}
