const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const created = await pool.query(
      'SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND created_at >= $2',
      [userId, sevenDaysAgo]
    );
    const completedWeek = await pool.query(
      "SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND status = 'Done' AND updated_at >= $2",
      [userId, sevenDaysAgo]
    );
    const overdue = await pool.query(
      "SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false AND status != 'Done' AND due_date < CURRENT_DATE",
      [userId]
    );
    const onHold = await pool.query(
      "SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false AND status = 'On Hold'",
      [userId]
    );

    const prevWeek = new Date(sevenDaysAgo);
    prevWeek.setDate(prevWeek.getDate() - 7);
    const prevCreated = await pool.query(
      'SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND created_at >= $2 AND created_at < $3',
      [userId, prevWeek, sevenDaysAgo]
    );
    const prevCompleted = await pool.query(
      "SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND status = 'Done' AND updated_at >= $2 AND updated_at < $3",
      [userId, prevWeek, sevenDaysAgo]
    );

    const statusBreakdown = await pool.query(
      "SELECT status, COUNT(*) as count FROM tasks WHERE user_id = $1 AND archived = false GROUP BY status",
      [userId]
    );

    const recentActivity = await pool.query(
      'SELECT * FROM activity_log WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10',
      [userId]
    );

    const upcomingTasks = await pool.query(
      "SELECT t.*, c.name as category_name FROM tasks t LEFT JOIN categories c ON t.category_id = c.id WHERE t.user_id = $1 AND t.archived = false AND t.status != 'Done' AND t.due_date IS NOT NULL ORDER BY t.due_date ASC LIMIT 5",
      [userId]
    );

    const createdCount = parseInt(created.rows[0].count);
    const completedCount = parseInt(completedWeek.rows[0].count);
    const prevCreatedCount = parseInt(prevCreated.rows[0].count);
    const prevCompletedCount = parseInt(prevCompleted.rows[0].count);

    res.json({
      stats: {
        created: createdCount,
        completed: completedCount,
        overdue: parseInt(overdue.rows[0].count),
        onHold: parseInt(onHold.rows[0].count),
        createdChange: prevCreatedCount > 0 ? Math.round(((createdCount - prevCreatedCount) / prevCreatedCount) * 100) : 0,
        completedChange: prevCompletedCount > 0 ? Math.round(((completedCount - prevCompletedCount) / prevCompletedCount) * 100) : 0,
      },
      statusBreakdown: statusBreakdown.rows,
      recentActivity: recentActivity.rows,
      upcomingTasks: upcomingTasks.rows
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
