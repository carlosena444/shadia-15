#!/usr/bin/env node
// Script to create an admin user in the MySQL database used by the app.
// Usage: node seedAdmin.js [email] [password] [full name]

const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");
const { randomUUID } = require("crypto");

// Load server .env (if present)
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const DB_HOST = process.env.DB_HOST || "127.0.0.1";
const DB_PORT = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;
const DB_USER = process.env.DB_USER || "root";
const DB_PASSWORD = process.env.DB_PASSWORD || "";
const DB_NAME = process.env.DB_NAME || "quince_invitados";

async function main() {
  const argv = process.argv.slice(2);
  const email = argv[0] || "admin@local";
  const password = argv[1] || "changeme123";
  const fullName = argv[2] || "Admin User";

  console.log(`Connecting to ${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}`);

  const hash = await bcrypt.hash(password, 10);
  const id = randomUUID();

  const conn = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
  });

  try {
    const [rows] = await conn.execute(
      "SELECT 1 FROM users WHERE email = ? LIMIT 1",
      [email],
    );
    if (rows.length > 0) {
      console.log("A user with that email already exists. Aborting.");
      process.exit(0);
    }

    await conn.execute(
      "INSERT INTO users (id, email, password_hash, full_name, is_admin) VALUES (?, ?, ?, ?, ?)",
      [id, email, hash, fullName, 1],
    );

    console.log("Admin user created:");
    console.log({ id, email, fullName });
    console.log("Store the password safely and change it after first login.");
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("Error creating admin:", err);
  process.exit(1);
});
