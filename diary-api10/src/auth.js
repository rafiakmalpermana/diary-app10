import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "./db.js";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) throw new Error("JWT_SECRET belum diset di .env");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const auth = Router();

// POST /api/auth/register
auth.post("/register", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!name || name.length > 100) {
    return res.status(400).json({ error: "Nama wajib diisi (maks 100 karakter)" });
  }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ error: "Email tidak valid" });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password minimal 8 karakter" });
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ error: "Password maksimal 72 byte" });
  }

  const hash = await bcrypt.hash(password, 12);
  try {
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name, email, hash]
    );
    return res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "Email sudah terdaftar" });
    }
    throw err;
  }
});

// POST /api/auth/login
auth.post("/login", async (req, res) => {
  const email =
    typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ error: "Email dan password wajib diisi" });
  }

  const [rows] = await pool.execute(
    "SELECT id, name, email, password_hash FROM users WHERE email = ?",
    [email]
  );
  const user = rows[0];
  const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
  if (!ok) {
    return res.status(401).json({ error: "Email atau password salah" });
  }

  const token = jwt.sign({ sub: String(user.id) }, JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "1h",
  });
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
});

// Middleware: Authorization: Bearer <token>
export function requireAuth(req, res, next) {
  const header = req.get("authorization") || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token tidak ada" });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ["HS256"] });
    const id = Number(payload.sub);
    if (!Number.isInteger(id) || id <= 0) throw new Error("bad sub");
    req.userId = id;
    next();
  } catch {
    return res.status(401).json({ error: "Token tidak valid atau kedaluwarsa" });
  }
}

// GET /api/auth/me
auth.get("/me", requireAuth, async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT id, name, email FROM users WHERE id = ?",
    [req.userId]
  );
  if (!rows[0]) return res.status(401).json({ error: "User tidak ditemukan" });
  return res.json(rows[0]);
});
