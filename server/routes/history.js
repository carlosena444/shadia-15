const express = require("express");
const router = express.Router();
const db = require("../db");

router.get("/", async (req, res) => {
  try {
    const rows = await db("arrival_history as h")
      .select("h.id", "h.created_at", "g.full_name", "g.id as guest_id")
      .leftJoin("guests as g", "g.id", "h.guest_id")
      .orderBy("h.created_at", "desc")
      .limit(50);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "could not fetch history" });
  }
});

module.exports = router;
