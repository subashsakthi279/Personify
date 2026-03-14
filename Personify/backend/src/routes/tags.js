const express = require('express');
const { pool } = require('../config/db');

const router = express.Router();

// GET all unique tags
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT name, COUNT(*) as count FROM tags GROUP BY name ORDER BY count DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tags' });
  }
});

// GET posts by tag
router.get('/:tag/posts', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.* FROM posts p
       INNER JOIN tags t ON p.id = t.post_id
       WHERE t.name = ?
       ORDER BY p.created_at DESC`,
      [req.params.tag]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch posts by tag' });
  }
});

module.exports = router;
