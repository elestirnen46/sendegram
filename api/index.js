
const express = require("express");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const pool = require("./db");
const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");

require("dotenv").config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET .env dosyasında tanımlı değil.");
}

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(express.json({ limit: "10mb" }));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false
}));

app.get("/health", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT current_database() AS database, NOW() AS time"
    );

    res.json({
      status: "ok",
      service: "SENDEGRAM API",
      database: result.rows[0].database,
      time: result.rows[0].time
    });
  } catch (error) {
    console.error("Database error:", error.message);
    res.status(503).json({
      status: "error",
      message: "Database connection failed"
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.listen(PORT, () => {
  console.log(`SENDEGRAM API running: http://localhost:${PORT}`);
});

