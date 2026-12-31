-- Run with: npm run db:schema (from the backend folder)
-- Use CREATE TABLE IF NOT EXISTS so the file is safe to run again.

CREATE TABLE IF NOT EXISTS users (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  family_name TEXT NOT NULL,
  street_address TEXT NOT NULL,
  city TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL, -- the hashed password, never the real one
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
