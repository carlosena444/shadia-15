const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const db = require("../db");

const JWT_SECRET = process.env.JWT_SECRET || "replace_this_secret";

// register (for convenience)
router.post("/register", async (req, res) => {
  const { email, password, full_name, is_admin } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "email and password required" });
  const hash = await bcrypt.hash(password, 10);
  const id = uuidv4();
  try {
    await db("users").insert({
      id,
      email,
      password_hash: hash,
      full_name: full_name || null,
      is_admin: is_admin ? 1 : 0,
    });
    return res.json({ id, email });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "could not create user" });
  }
});

// login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "email and password required" });
  const user = await db("users").where({ email }).first();
  if (!user) return res.status(401).json({ error: "invalid credentials" });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: "invalid credentials" });
  const token = jwt.sign(
    { sub: user.id, is_admin: !!user.is_admin },
    JWT_SECRET,
    { expiresIn: "12h" },
  );
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      is_admin: !!user.is_admin,
    },
  });
});

module.exports = router;
