const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');

const router = express.Router();

// GET comments for a post
router.get('/post/:postId', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC',
      [req.params.postId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// POST create a comment
router.post('/', async (req, res) => {
  const { post_id, content, author = 'Anonymous' } = req.body;
  if (!post_id || !content) return res.status(400).json({ error: 'post_id and content are required' });

  const id = uuidv4();
  try {
    await pool.query(
      'INSERT INTO comments (id, post_id, author, content) VALUES (?, ?, ?, ?)',
      [id, post_id, author, content]
    );
    const [rows] = await pool.query('SELECT * FROM comments WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

// DELETE a comment
router.delete('/:id', async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT id FROM comments WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Comment not found' });

    await pool.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

module.exports = router;
