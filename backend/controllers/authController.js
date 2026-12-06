import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { generatePassword } from "../utils/generatePassword.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const normalizePhone = (p) => String(p).replace(/[\s\-()]/g, "");
const PHONE_RE = /^\+?\d{10,15}$/;

// POST /api/auth/register  (helper so you have users to test with)
export async function register(req, res) {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !phone || !password)
      return res.status(400).json({ message: "All fields are required." });
    if (!EMAIL_RE.test(email))
      return res.status(400).json({ message: "Invalid email address." });
    const cleanPhone = normalizePhone(phone);
    if (!PHONE_RE.test(cleanPhone))
      return res.status(400).json({ message: "Invalid phone number." });
    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters." });

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)",
      [name.trim(), email.trim().toLowerCase(), cleanPhone, hash]
    );
    res.status(201).json({ message: "Registration successful." });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ message: "Email or phone already registered." });
    console.error(err);
    res.status(500).json({ message: "Server error.", debug: err.code, host: err.hostname, envHost: process.env.DB_HOST });
  }
}

// POST /api/auth/login  (lets you verify the new password works)
export async function login(req, res) {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password)
      return res.status(400).json({ message: "All fields are required." });

    const isEmail = identifier.includes("@");
    const [rows] = await pool.query(
      `SELECT * FROM users WHERE ${isEmail ? "email" : "phone"} = ?`,
      [isEmail ? identifier.trim().toLowerCase() : normalizePhone(identifier)]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return res.status(401).json({ message: "Invalid credentials." });

    res.json({ message: `Welcome back, ${user.name}!` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
}

// POST /api/auth/forgot-password
export async function forgotPassword(req, res) {
  try {
    const { identifier } = req.body;
    if (!identifier)
      return res.status(400).json({ message: "Enter your email or phone number." });

    const value = identifier.trim();
    const isEmail = value.includes("@");

    if (isEmail && !EMAIL_RE.test(value))
      return res.status(400).json({ message: "Invalid email address." });
    if (!isEmail && !PHONE_RE.test(normalizePhone(value)))
      return res.status(400).json({ message: "Invalid phone number." });

    const [rows] = await pool.query(
      `SELECT id FROM users WHERE ${isEmail ? "email" : "phone"} = ?`,
      [isEmail ? value.toLowerCase() : normalizePhone(value)]
    );
    const user = rows[0];
    if (!user)
      return res.status(404).json({ message: "No account found with those details." });

    const newPassword = generatePassword(12);
    const hash = await bcrypt.hash(newPassword, 10);

    // Atomic "once per day" check: only updates if no reset happened today.
    // Prevents race conditions from two simultaneous requests.
    const [result] = await pool.query(
      `UPDATE users
          SET password_hash = ?, last_reset_date = CURDATE()
        WHERE id = ?
          AND (last_reset_date IS NULL OR last_reset_date < CURDATE())`,
      [hash, user.id]
    );

    if (result.affectedRows === 0)
      return res.status(429).json({ message: "You can use this option only one time per day." });

    // TODO (production): send `newPassword` via email (nodemailer) or SMS (Twilio)
    const payload = { message: "Your password has been reset successfully." };
    if (process.env.SHOW_PASSWORD_IN_RESPONSE === "true") payload.newPassword = newPassword;

    res.json(payload);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error." });
  }
}