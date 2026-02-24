const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT c.*, (SELECT COUNT(*) FROM tasks t WHERE t.category_id = c.id AND t.archived = false) as task_count FROM categories c WHERE c.user_id = $1 AND c.archived = false ORDER BY c.path',
      [req.session.userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Get categories error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, path, parent_id, color } = req.body;
    if (!name || !path) return res.status(400).json({ error: 'Name and path are required' });
    const result = await pool.query(
      'INSERT INTO categories (name, path, parent_id, user_id, color) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, path, parent_id || null, req.session.userId, color || '#6366f1']
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Create category error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, color } = req.body;
    const result = await pool.query(
      'UPDATE categories SET name = $1, color = COALESCE($2, color) WHERE id = $3 AND user_id = $4 RETURNING *',
      [name, color, req.params.id, req.session.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Category not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:id/archive', async (req, res) => {
  try {
    await pool.query('UPDATE categories SET archived = true WHERE id = $1 AND user_id = $2', [req.params.id, req.session.userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM categories WHERE id = $1 AND user_id = $2', [req.params.id, req.session.userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:id/mark-all-done', async (req, res) => {
  try {
    await pool.query(
      "UPDATE tasks SET status = 'Done', updated_at = NOW() WHERE category_id = $1 AND user_id = $2 AND archived = false",
      [req.params.id, req.session.userId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:id/change-status', async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query(
      'UPDATE tasks SET status = $1, updated_at = NOW() WHERE category_id = $2 AND user_id = $3 AND archived = false',
      [status, req.params.id, req.session.userId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
