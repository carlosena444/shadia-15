const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (req, res) => {
  const guests = await db("guests").select("*").orderBy("table_number");
  res.json(guests);
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const guest = await db("guests").where({ id }).first();
    if (!guest) return res.status(404).json({ error: "not found" });
    res.json(guest);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "failed" });
  }
});

router.post("/", async (req, res) => {
  const { id, full_name, table_number, qr_code } = req.body;
  try {
    await db("guests").insert({ id, full_name, table_number, qr_code });
    const inserted = await db("guests").where({ id }).first();
    // notify via socket
    const io = req.app.get("io");
    io.emit("guests_updated");
    res.json(inserted);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "could not insert guest" });
  }
});

router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const changes = req.body;
  try {
    await db("guests").where({ id }).update(changes);
    const updated = await db("guests").where({ id }).first();
    const io = req.app.get("io");
    io.emit("guests_updated");
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "could not update guest" });
  }
});

module.exports = router;
