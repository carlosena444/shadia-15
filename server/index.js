require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const db = require("./db");

const authRoutes = require("./routes/auth");
const guestsRoutes = require("./routes/guests");
const checkinRoutes = require("./routes/checkin");
const historyRoutes = require("./routes/history");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

// attach io to app for route use
app.set("io", io);

app.use("/api/auth", authRoutes);
app.use("/api/guests", guestsRoutes);
app.use("/api/checkin", checkinRoutes);
app.use("/api/history", historyRoutes);

app.get("/api/health", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log("Server listening on", PORT);
});

io.on("connection", (socket) => {
  console.log("socket connected", socket.id);
  socket.on("disconnect", () => console.log("socket disconnected", socket.id));
});
