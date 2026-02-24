const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { q, status, priority, category } = req.query;
    if (!q || q.trim().length === 0) return res.json([]);

    let query = `SELECT t.*, c.name as category_name FROM tasks t LEFT JOIN categories c ON t.category_id = c.id
                 WHERE t.user_id = $1 AND t.archived = false AND (t.title ILIKE $2 OR t.description ILIKE $2 OR t.category_path ILIKE $2)`;
    const params = [req.session.userId, `%${q}%`];
    let idx = 3;

    if (status) { query += ` AND t.status = $${idx++}`; params.push(status); }
    if (priority) { query += ` AND t.priority = $${idx++}`; params.push(priority); }
    if (category) { query += ` AND t.category_id = $${idx++}`; params.push(category); }

    query += ' ORDER BY t.updated_at DESC LIMIT 50';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
