import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./db.js";
import { auth } from "./auth.js";
import { diaries } from "./diaries.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "64kb" }));

app.get("/health", async (_req, res) => {
  await pool.query("SELECT 1");
  res.json({ ok: true, db: "up" });
});

app.use("/api/auth", auth);
app.use("/api/diaries", diaries);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint tidak ditemukan" });
});

// Global error handler (Express 5 meneruskan error async otomatis)
app.use((err, _req, res, _next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Body JSON tidak valid" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Body terlalu besar" });
  }
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan server" });
});

const PORT = Number(process.env.PORT || 3000);
app.listen(PORT, "0.0.0.0", () => {
  console.log(`API berjalan di http://0.0.0.0:${PORT}`);
});
