const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");
const pool = require("../db");

const authenticateToken = require("../middleware/auth");

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false
});

function validBirthDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) return false;

  const today = new Date();
  let age = today.getUTCFullYear() - year;

  const birthdayPassed =
    today.getUTCMonth() + 1 > month ||
    (today.getUTCMonth() + 1 === month &&
      today.getUTCDate() >= day);

  if (!birthdayPassed) age--;

  return age >= 18;
}

function createToken(user) {
  return jwt.sign(
    { sub: String(user.id), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
}

router.post("/register", async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      display_name,
      birth_date
    } = req.body || {};

    if (!username || !/^[a-zA-Z0-9._]{3,30}$/.test(username)) {
      return res.status(400).json({
        error: "Kullanıcı adı 3-30 karakter olmalı; harf, rakam, nokta ve alt çizgi kullanılabilir."
      });
    }

    if (
      !email ||
      email.length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        error: "Geçerli bir e-posta adresi girin."
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 10 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        error: "Şifre en az 10 karakter olmalı ve 72 baytı aşmamalı."
      });
    }

    if (
      typeof display_name !== "string" ||
      !display_name.trim() ||
      display_name.trim().length > 80
    ) {
      return res.status(400).json({
        error: "Görünen ad 1-80 karakter arasında olmalı."
      });
    }

    if (!validBirthDate(birth_date)) {
      return res.status(400).json({
        error: "SENDEGRAM'a yalnızca 18 yaşını doldurmuş kişiler kayıt olabilir. Doğum tarihini kontrol edin."
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users
       (username, email, password_hash, display_name, birth_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, username, email, display_name, birth_date, created_at`,
      [
        username.trim(),
        email.trim().toLowerCase(),
        passwordHash,
        display_name.trim(),
        birth_date
      ]
    );

    const user = result.rows[0];

    res.status(201).json({
      message: "Hesap başarıyla oluşturuldu.",
      user,
      token: createToken(user)
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        error: "Bu kullanıcı adı veya e-posta adresi zaten kullanılıyor."
      });
    }

    console.error("Register error:", error.message);
    res.status(500).json({
      error: "Kayıt sırasında bir hata oluştu."
    });
  }
});

router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { login, password } = req.body || {};

    if (
      typeof login !== "string" ||
      typeof password !== "string" ||
      !login.trim() ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        error: "Giriş bilgilerini kontrol edin."
      });
    }

    const result = await pool.query(
      `SELECT id, username, email, password_hash, display_name
       FROM users
       WHERE lower(username) = lower($1)
          OR lower(email) = lower($1)
       LIMIT 2`,
      [login.trim()]
    );

    if (
      result.rows.length !== 1 ||
      !(await bcrypt.compare(password, result.rows[0].password_hash))
    ) {
      return res.status(401).json({
        error: "Kullanıcı bilgileri veya şifre hatalı."
      });
    }

    const user = result.rows[0];

    res.json({
      message: "Giriş başarılı.",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        display_name: user.display_name
      },
      token: createToken(user)
    });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({
      error: "Giriş sırasında bir hata oluştu."
    });
  }
});
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, email, display_name, birth_date, created_at
       FROM users
       WHERE id = $1`,
      [req.user.sub]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Kullanıcı bulunamadı."
      });
    }

    res.json({
      user: result.rows[0]
    });
  } catch (error) {
    console.error("Profile error:", error.message);
    res.status(500).json({
      error: "Profil bilgileri alınamadı."
    });
  }
});
module.exports = router;
