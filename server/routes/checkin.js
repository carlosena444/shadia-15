const express = require("express");
const router = express.Router();
const db = require("../db");
const { v4: uuidv4 } = require("uuid");

router.post("/", async (req, res) => {
  const { id } = req.body; // guest id from QR
  if (!id) return res.status(400).json({ error: "guest id required" });
  try {
    const guest = await db("guests").where({ id }).first();
    if (!guest) return res.status(404).json({ error: "guest not found" });
    if (guest.arrived)
      return res.status(400).json({ error: "guest already arrived" });

    await db("guests")
      .where({ id })
      .update({ arrived: 1, arrival_time: new Date() });
    await db("arrival_history").insert({ id: uuidv4(), guest_id: id });

    const io = req.app.get("io");
    io.emit("guests_updated");
    io.emit("arrival", { id, full_name: guest.full_name });

    res.json({ ok: true, guest: { ...guest, arrived: 1 } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "checkin failed" });
  }
});

module.exports = router;
