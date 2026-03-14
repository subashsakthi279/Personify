const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/db');

const router = express.Router();

// GET all posts
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, content, author, emoji, created_at, updated_at FROM posts ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// GET single post with comments
router.get('/:id', async (req, res) => {
  try {
    const [posts] = await pool.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    if (posts.length === 0) return res.status(404).json({ error: 'Post not found' });

    const [comments] = await pool.query(
      'SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC',
      [req.params.id]
    );
    const [tags] = await pool.query(
      'SELECT name FROM tags WHERE post_id = ?',
      [req.params.id]
    );

    res.json({ ...posts[0], comments, tags: tags.map(t => t.name) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// POST create a new post
router.post('/', async (req, res) => {
  const { title, content, author = 'Anonymous', emoji = '✍️', tags = [] } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content are required' });

  const id = uuidv4();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      'INSERT INTO posts (id, title, content, author, emoji) VALUES (?, ?, ?, ?, ?)',
      [id, title, content, author, emoji]
    );
    if (tags.length > 0) {
      const tagValues = tags.map(tag => [uuidv4(), id, tag.slice(0, 50)]);
      await conn.query('INSERT INTO tags (id, post_id, name) VALUES ?', [tagValues]);
    }
    await conn.commit();

    const [rows] = await conn.query('SELECT * FROM posts WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to create post' });
  } finally {
    conn.release();
  }
});

// PUT update a post
router.put('/:id', async (req, res) => {
  const { title, content, emoji } = req.body;
  try {
    const [existing] = await pool.query('SELECT id FROM posts WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Post not found' });

    await pool.query(
      'UPDATE posts SET title = COALESCE(?, title), content = COALESCE(?, content), emoji = COALESCE(?, emoji) WHERE id = ?',
      [title, content, emoji, req.params.id]
    );

    const [rows] = await pool.query('SELECT * FROM posts WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update post' });
  }
});

// DELETE a post
router.delete('/:id', async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT id FROM posts WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Post not found' });

    await pool.query('DELETE FROM posts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

module.exports = router;
