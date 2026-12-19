const express = require("express");
const pool = require("../db");
const authenticateToken = require("../middleware/auth");

const router = express.Router();

router.use(authenticateToken);

// Gönderileri listele
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.id,
        p.user_id,
        p.content,
        p.media_type,
        p.media_url,
        p.visibility,
        p.created_at,
        u.username,
        u.display_name,
        COUNT(DISTINCT l.user_id)::int AS likes_count,
        COUNT(DISTINCT c.id)::int AS comments_count
      FROM posts p
      JOIN users u ON u.id = p.user_id
      LEFT JOIN likes l ON l.post_id = p.id
      LEFT JOIN comments c ON c.post_id = p.id
      WHERE p.visibility = 'public'
         OR p.user_id = $1
         OR (
           p.visibility = 'followers'
           AND EXISTS (
             SELECT 1
             FROM follows f
             WHERE f.follower_id = $1
               AND f.following_id = p.user_id
           )
         )
      GROUP BY p.id, u.id
      ORDER BY p.created_at DESC
      LIMIT 50
    `, [req.user.sub]);

    res.json({ posts: result.rows });
  } catch (error) {
    console.error("Posts list error:", error.message);
    res.status(500).json({
      error: "Gönderiler alınamadı."
    });
  }
});

// Yeni gönderi oluştur
router.post("/", async (req, res) => {
  try {
    const {
      content = "",
      media_type = "none",
      media_url = null,
      visibility = "public"
    } = req.body || {};

    if (typeof content !== "string" || content.length > 5000) {
      return res.status(400).json({
        error: "Gönderi metni en fazla 5000 karakter olabilir."
      });
    }

    if (!["none", "image", "video"].includes(media_type)) {
      return res.status(400).json({
        error: "Geçersiz medya türü."
      });
    }

    if (!["public", "followers", "private"].includes(visibility)) {
      return res.status(400).json({
        error: "Geçersiz gönderi görünürlüğü."
      });
    }

    if (
      media_url !== null &&
      (typeof media_url !== "string" || media_url.length > 2048)
    ) {
      return res.status(400).json({
        error: "Geçersiz medya adresi."
      });
    }

    if (!content.trim() && !media_url) {
      return res.status(400).json({
        error: "Gönderi metin veya medya içermelidir."
      });
    }

    if (media_type !== "none" && !media_url) {
      return res.status(400).json({
        error: "Fotoğraf veya video adresi gereklidir."
      });
    }

    const result = await pool.query(`
      INSERT INTO posts
        (user_id, content, media_type, media_url, visibility)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [
      req.user.sub,
      content.trim(),
      media_type,
      media_url,
      visibility
    ]);

    res.status(201).json({
      message: "Gönderi oluşturuldu.",
      post: result.rows[0]
    });
  } catch (error) {
    console.error("Create post error:", error.message);
    res.status(500).json({
      error: "Gönderi oluşturulamadı."
    });
  }
});

module.exports = router;
