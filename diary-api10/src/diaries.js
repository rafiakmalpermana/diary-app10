import { Router } from "express";
import { pool } from "./db.js";
import { requireAuth } from "./auth.js";

export const diaries = Router();
diaries.use(requireAuth);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validate(body) {
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const diary_date = typeof body?.diary_date === "string" ? body.diary_date.trim() : "";
  const text = typeof body?.body === "string" ? body.body.trim() : "";
  const mood = typeof body?.mood === "string" ? body.mood.trim() : "";

  if (!title || title.length > 150) return { error: "Judul wajib diisi (maks 150 karakter)" };
  if (!DATE_RE.test(diary_date) || Number.isNaN(Date.parse(diary_date))) {
    return { error: "Tanggal harus berformat YYYY-MM-DD" };
  }
  if (!text) return { error: "Isi diary wajib diisi" };
  if (mood.length > 20) return { error: "Mood maksimal 20 karakter" };
  return { value: { title, diary_date, body: text, mood } };
}

const COLS = "id, title, diary_date, body, mood, created_at";

// GET /api/diaries
diaries.get("/", async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT ${COLS} FROM diaries WHERE user_id = ? ORDER BY diary_date DESC, id DESC`,
    [req.userId]
  );
  res.json(rows);
});

// GET /api/diaries/:id
diaries.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: "Diary tidak ditemukan" });
  const [rows] = await pool.execute(
    `SELECT ${COLS} FROM diaries WHERE id = ? AND user_id = ?`,
    [id, req.userId]
  );
  if (!rows[0]) return res.status(404).json({ error: "Diary tidak ditemukan" });
  res.json(rows[0]);
});

// POST /api/diaries
diaries.post("/", async (req, res) => {
  const { error, value } = validate(req.body);
  if (error) return res.status(400).json({ error });
  const [result] = await pool.execute(
    "INSERT INTO diaries (user_id, title, diary_date, body, mood) VALUES (?, ?, ?, ?, ?)",
    [req.userId, value.title, value.diary_date, value.body, value.mood]
  );
  const [rows] = await pool.execute(
    `SELECT ${COLS} FROM diaries WHERE id = ? AND user_id = ?`,
    [result.insertId, req.userId]
  );
  res.status(201).json(rows[0]);
});

// PUT /api/diaries/:id (full update)
diaries.put("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: "Diary tidak ditemukan" });
  const { error, value } = validate(req.body);
  if (error) return res.status(400).json({ error });
  const [result] = await pool.execute(
    "UPDATE diaries SET title = ?, diary_date = ?, body = ?, mood = ? WHERE id = ? AND user_id = ?",
    [value.title, value.diary_date, value.body, value.mood, id, req.userId]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: "Diary tidak ditemukan" });
  }
  const [rows] = await pool.execute(
    `SELECT ${COLS} FROM diaries WHERE id = ? AND user_id = ?`,
    [id, req.userId]
  );
  res.json(rows[0]);
});

// DELETE /api/diaries/:id
diaries.delete("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: "Diary tidak ditemukan" });
  const [result] = await pool.execute(
    "DELETE FROM diaries WHERE id = ? AND user_id = ?",
    [id, req.userId]
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ error: "Diary tidak ditemukan" });
  }
  res.status(204).end();
});
