const express = require('express');
const pool = require('../db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const { category, status, priority, due_from, due_to, sort, archived } = req.query;
    let query = 'SELECT t.*, c.name as category_name FROM tasks t LEFT JOIN categories c ON t.category_id = c.id WHERE t.user_id = $1';
    const params = [req.session.userId];
    let idx = 2;

    if (archived === 'true') {
      query += ` AND t.archived = true`;
    } else {
      query += ` AND t.archived = false`;
    }
    if (category) { query += ` AND t.category_id = $${idx++}`; params.push(category); }
    if (status) { query += ` AND t.status = $${idx++}`; params.push(status); }
    if (priority) { query += ` AND t.priority = $${idx++}`; params.push(priority); }
    if (due_from) { query += ` AND t.due_date >= $${idx++}`; params.push(due_from); }
    if (due_to) { query += ` AND t.due_date <= $${idx++}`; params.push(due_to); }

    switch (sort) {
      case 'priority_desc': query += ' ORDER BY CASE t.priority WHEN \'High\' THEN 1 WHEN \'Medium\' THEN 2 WHEN \'Low\' THEN 3 END'; break;
      case 'priority_asc': query += ' ORDER BY CASE t.priority WHEN \'Low\' THEN 1 WHEN \'Medium\' THEN 2 WHEN \'High\' THEN 3 END'; break;
      case 'due_date_asc': query += ' ORDER BY t.due_date ASC NULLS LAST'; break;
      case 'due_date_desc': query += ' ORDER BY t.due_date DESC NULLS LAST'; break;
      case 'status': query += ' ORDER BY CASE t.status WHEN \'In Progress\' THEN 1 WHEN \'Todo\' THEN 2 WHEN \'On Hold\' THEN 3 WHEN \'Done\' THEN 4 END'; break;
      case 'created_desc': query += ' ORDER BY t.created_at DESC'; break;
      default: query += ' ORDER BY CASE t.priority WHEN \'High\' THEN 1 WHEN \'Medium\' THEN 2 WHEN \'Low\' THEN 3 END, t.created_at DESC';
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Get tasks error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const userId = req.session.userId;
    const total = await pool.query('SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false', [userId]);
    const inProgress = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false AND status = 'In Progress'", [userId]);
    const completed = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false AND status = 'Done'", [userId]);
    const overdue = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false AND status != 'Done' AND due_date < CURRENT_DATE", [userId]);

    res.json({
      total: parseInt(total.rows[0].count),
      inProgress: parseInt(inProgress.rows[0].count),
      completed: parseInt(completed.rows[0].count),
      overdue: parseInt(overdue.rows[0].count)
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT t.*, u.name as created_by_name FROM tasks t JOIN users u ON t.user_id = u.id WHERE t.id = $1 AND t.user_id = $2',
      [req.params.id, req.session.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

function validateTaskInput(body) {
  const errors = [];
  const { title, priority, status, due_date, recurring_rule } = body;
  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    errors.push('Title must be at least 3 characters');
  }
  if (title && title.length > 500) {
    errors.push('Title must not exceed 500 characters');
  }
  if (priority && !['Low', 'Medium', 'High'].includes(priority)) {
    errors.push('Priority must be Low, Medium, or High');
  }
  if (status && !['Todo', 'In Progress', 'On Hold', 'Done'].includes(status)) {
    errors.push('Status must be Todo, In Progress, On Hold, or Done');
  }
  if (due_date) {
    const parsed = new Date(due_date);
    if (isNaN(parsed.getTime())) {
      errors.push('Due date must be a valid date');
    }
  }
  if (recurring_rule && !['None', 'Daily', 'Weekly', 'Monthly', 'Yearly'].includes(recurring_rule)) {
    errors.push('Recurring rule must be None, Daily, Weekly, Monthly, or Yearly');
  }
  return errors;
}

router.post('/', async (req, res) => {
  try {
    const { title, description, priority, status, due_date, recurring_rule, category_path } = req.body;
    const validationErrors = validateTaskInput(req.body);
    if (validationErrors.length > 0) return res.status(400).json({ error: validationErrors.join('. ') });

    let categoryId = null;
    if (category_path) {
      const catResult = await pool.query('SELECT id FROM categories WHERE path = $1 AND user_id = $2', [category_path, req.session.userId]);
      if (catResult.rows.length > 0) categoryId = catResult.rows[0].id;
    }

    const countResult = await pool.query('SELECT COUNT(*) FROM tasks WHERE user_id = $1', [req.session.userId]);
    const displayId = `T${parseInt(countResult.rows[0].count) + 101}`;

    const result = await pool.query(
      `INSERT INTO tasks (display_id, title, description, priority, status, due_date, recurring_rule, category_id, category_path, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [displayId, title, description || '', priority || 'Medium', status || 'Todo', due_date || null, recurring_rule || 'None', categoryId, category_path || '', req.session.userId]
    );

    await pool.query(
      'INSERT INTO activity_log (action, task_id, task_title, category_path, user_id) VALUES ($1, $2, $3, $4, $5)',
      ['Created', result.rows[0].id, title, category_path || '', req.session.userId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, description, priority, status, due_date, recurring_rule, category_path } = req.body;
    const validationErrors = validateTaskInput(req.body);
    if (validationErrors.length > 0) return res.status(400).json({ error: validationErrors.join('. ') });

    let categoryId = null;
    if (category_path) {
      const catResult = await pool.query('SELECT id FROM categories WHERE path = $1 AND user_id = $2', [category_path, req.session.userId]);
      if (catResult.rows.length > 0) categoryId = catResult.rows[0].id;
    }

    const oldTask = await pool.query('SELECT status FROM tasks WHERE id = $1 AND user_id = $2', [req.params.id, req.session.userId]);
    if (oldTask.rows.length === 0) return res.status(404).json({ error: 'Task not found' });

    const result = await pool.query(
      `UPDATE tasks SET title=$1, description=$2, priority=$3, status=$4, due_date=$5, recurring_rule=$6, category_id=$7, category_path=$8, updated_at=NOW()
       WHERE id=$9 AND user_id=$10 RETURNING *`,
      [title, description || '', priority || 'Medium', status || 'Todo', due_date || null, recurring_rule || 'None', categoryId, category_path || '', req.params.id, req.session.userId]
    );

    let action = 'Updated';
    if (oldTask.rows[0].status !== status) {
      if (status === 'Done') action = 'Completed';
      else if (status === 'On Hold') action = 'Put on hold';
      else action = 'Updated';
    }

    await pool.query(
      'INSERT INTO activity_log (action, task_id, task_title, category_path, user_id) VALUES ($1, $2, $3, $4, $5)',
      [action, req.params.id, title, category_path || '', req.session.userId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:id/duplicate', async (req, res) => {
  try {
    const orig = await pool.query('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [req.params.id, req.session.userId]);
    if (orig.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    const t = orig.rows[0];

    const countResult = await pool.query('SELECT COUNT(*) FROM tasks WHERE user_id = $1', [req.session.userId]);
    const displayId = `T${parseInt(countResult.rows[0].count) + 101}`;

    const result = await pool.query(
      `INSERT INTO tasks (display_id, title, description, priority, status, due_date, recurring_rule, category_id, category_path, user_id)
       VALUES ($1, $2, $3, $4, 'Todo', $5, $6, $7, $8, $9) RETURNING *`,
      [displayId, t.title + ' (Copy)', t.description, t.priority, t.due_date, t.recurring_rule, t.category_id, t.category_path, req.session.userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:id/archive', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE tasks SET archived = true, updated_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.session.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:id/unarchive', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE tasks SET archived = false, updated_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *',
      [req.params.id, req.session.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2', [req.params.id, req.session.userId]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/bulk-action', async (req, res) => {
  try {
    const { taskIds, action, value } = req.body;
    if (!taskIds || !Array.isArray(taskIds) || taskIds.length === 0) {
      return res.status(400).json({ error: 'No tasks selected' });
    }
    if (!action) return res.status(400).json({ error: 'No action specified' });

    const userId = req.session.userId;
    let updated = 0;

    for (const id of taskIds) {
      let result;
      switch (action) {
        case 'change_status':
          if (!['Todo', 'In Progress', 'On Hold', 'Done'].includes(value)) {
            return res.status(400).json({ error: 'Invalid status value' });
          }
          result = await pool.query(
            'UPDATE tasks SET status = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *',
            [value, id, userId]
          );
          break;
        case 'change_priority':
          if (!['Low', 'Medium', 'High'].includes(value)) {
            return res.status(400).json({ error: 'Invalid priority value' });
          }
          result = await pool.query(
            'UPDATE tasks SET priority = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *',
            [value, id, userId]
          );
          break;
        case 'archive':
          result = await pool.query(
            'UPDATE tasks SET archived = true, updated_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *',
            [id, userId]
          );
          break;
        case 'delete':
          result = await pool.query('DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id', [id, userId]);
          break;
        default:
          return res.status(400).json({ error: 'Invalid action' });
      }
      if (result && result.rows.length > 0) updated++;
    }

    res.json({ success: true, updated });
  } catch (err) {
    console.error('Bulk action error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/import-demo', async (req, res) => {
  try {
    const userId = req.session.userId;
    const demoCategories = [
      { name: 'Work', path: 'Work', parent: null, color: '#6366f1' },
      { name: 'Projects', path: 'Work/Projects', parent: 'Work', color: '#8b5cf6' },
      { name: 'Client', path: 'Work/Projects/Client', parent: 'Work/Projects', color: '#a78bfa' },
      { name: 'Website', path: 'Work/Projects/Website', parent: 'Work/Projects', color: '#7c3aed' },
      { name: 'Internal', path: 'Work/Projects/Internal', parent: 'Work/Projects', color: '#6d28d9' },
      { name: 'Mobile', path: 'Work/Projects/Mobile', parent: 'Work/Projects', color: '#5b21b6' },
      { name: 'Meetings', path: 'Work/Meetings', parent: 'Work', color: '#3b82f6' },
      { name: 'Team', path: 'Work/Meetings/Team', parent: 'Work/Meetings', color: '#2563eb' },
      { name: 'Marketing', path: 'Work/Marketing', parent: 'Work', color: '#f59e0b' },
      { name: 'Strategy', path: 'Work/Marketing/Strategy', parent: 'Work/Marketing', color: '#d97706' },
      { name: 'Development', path: 'Work/Development', parent: 'Work', color: '#10b981' },
      { name: 'Review', path: 'Work/Development/Review', parent: 'Work/Development', color: '#059669' },
      { name: 'Personal', path: 'Personal', parent: null, color: '#f97316' },
      { name: 'Health', path: 'Personal/Health', parent: 'Personal', color: '#ef4444' },
      { name: 'Exercise', path: 'Personal/Health/Exercise', parent: 'Personal/Health', color: '#dc2626' },
      { name: 'Portfolio', path: 'Personal/Projects', parent: 'Personal', color: '#ec4899' },
      { name: 'Portfolio', path: 'Personal/Projects/Portfolio', parent: 'Personal/Projects', color: '#db2777' },
      { name: 'Home', path: 'Home', parent: null, color: '#ef4444' },
    ];

    const catIds = {};
    for (const cat of demoCategories) {
      const parentId = cat.parent ? catIds[cat.parent] || null : null;
      const result = await pool.query(
        'INSERT INTO categories (name, path, parent_id, user_id, color) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING RETURNING id',
        [cat.name, cat.path, parentId, userId, cat.color]
      );
      if (result.rows.length > 0) catIds[cat.path] = result.rows[0].id;
    }

    const today = new Date();
    const demoTasks = [
      { title: 'Complete project proposal', desc: 'Finalize the project proposal document for the client meeting next week. Include budget breakdown, timeline, and deliverables.', priority: 'High', status: 'In Progress', due: -1, cat: 'Work/Projects/Client' },
      { title: 'Review client feedback', desc: 'Go through all client feedback from the last sprint and create action items.', priority: 'High', status: 'Todo', due: 1, cat: 'Work/Projects/Client' },
      { title: 'Team meeting preparation', desc: 'Prepare agenda and slides for the weekly team meeting.', priority: 'Medium', status: 'Todo', due: 1, cat: 'Work/Meetings/Team' },
      { title: 'Marketing campaign strategy', desc: 'Draft the Q1 marketing campaign strategy with target metrics.', priority: 'Medium', status: 'In Progress', due: 2, cat: 'Work/Marketing/Strategy' },
      { title: 'Website redesign mockups', desc: 'Create high-fidelity mockups for the new website design.', priority: 'High', status: 'Done', due: -1, cat: 'Work/Projects/Website' },
      { title: 'Code review session', desc: 'Review pull requests and provide feedback on code quality.', priority: 'Medium', status: 'Todo', due: 2, cat: 'Work/Development/Review' },
      { title: 'Morning workout routine', desc: 'Complete morning workout including cardio and strength training.', priority: 'Medium', status: 'Todo', due: 0, cat: 'Personal/Health/Exercise', recurring: 'Daily' },
      { title: 'Update portfolio website', desc: 'Add recent projects and update skills section on portfolio.', priority: 'Low', status: 'Todo', due: 4, cat: 'Personal/Projects/Portfolio' },
      { title: 'Mobile app development', desc: 'Continue development on the mobile app MVP features.', priority: 'High', status: 'On Hold', due: 5, cat: 'Work/Projects/Mobile' },
      { title: 'Sprint retrospective', desc: 'Facilitate sprint retrospective meeting with the team.', priority: 'Medium', status: 'Todo', due: 3, cat: 'Work/Meetings/Team' },
      { title: 'Database optimization', desc: 'Optimize database queries and add indexes for performance.', priority: 'High', status: 'In Progress', due: 1, cat: 'Work/Development/Review' },
      { title: 'Content calendar', desc: 'Plan social media content calendar for next month.', priority: 'Low', status: 'Todo', due: 7, cat: 'Work/Marketing/Strategy' },
      { title: 'Client onboarding docs', desc: 'Create onboarding documentation for new clients.', priority: 'Medium', status: 'In Progress', due: 3, cat: 'Work/Projects/Client' },
      { title: 'Security audit', desc: 'Conduct security audit of the main application.', priority: 'High', status: 'Todo', due: 5, cat: 'Work/Development/Review' },
      { title: 'Grocery shopping', desc: 'Weekly grocery shopping list.', priority: 'Low', status: 'Todo', due: 0, cat: 'Home', recurring: 'Weekly' },
      { title: 'Read technical articles', desc: 'Read and summarize latest tech articles.', priority: 'Low', status: 'Todo', due: 2, cat: 'Personal/Health/Exercise' },
      { title: 'API documentation', desc: 'Update API documentation with new endpoints.', priority: 'Medium', status: 'In Progress', due: 2, cat: 'Work/Development/Review' },
      { title: 'Budget review', desc: 'Review monthly project budgets and expenses.', priority: 'Medium', status: 'Todo', due: 5, cat: 'Work/Projects/Internal' },
      { title: 'UI component library', desc: 'Build reusable UI component library for the design system.', priority: 'Medium', status: 'In Progress', due: 7, cat: 'Work/Projects/Website' },
      { title: 'Email newsletter', desc: 'Draft and send monthly email newsletter.', priority: 'Low', status: 'Todo', due: 10, cat: 'Work/Marketing/Strategy', recurring: 'Monthly' },
      { title: 'Performance review prep', desc: 'Prepare for upcoming performance reviews.', priority: 'High', status: 'Todo', due: 6, cat: 'Work/Meetings/Team' },
      { title: 'Clean house', desc: 'Weekly house cleaning routine.', priority: 'Medium', status: 'Todo', due: 0, cat: 'Home', recurring: 'Weekly' },
      { title: 'Backup servers', desc: 'Run backup on all production servers.', priority: 'High', status: 'Done', due: -2, cat: 'Work/Development/Review' },
      { title: 'Design system tokens', desc: 'Define design tokens for spacing, typography, and colors.', priority: 'Low', status: 'Done', due: -3, cat: 'Work/Projects/Website' },
    ];

    for (let i = 0; i < demoTasks.length; i++) {
      const t = demoTasks[i];
      const dueDate = new Date(today);
      dueDate.setDate(dueDate.getDate() + t.due);
      const catId = catIds[t.cat] || null;

      await pool.query(
        `INSERT INTO tasks (display_id, title, description, priority, status, due_date, recurring_rule, category_id, category_path, user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [`T${101 + i}`, t.title, t.desc, t.priority, t.status, dueDate.toISOString().split('T')[0], t.recurring || 'None', catId, t.cat, userId]
      );

      await pool.query(
        'INSERT INTO activity_log (action, task_id, task_title, category_path, user_id, created_at) VALUES ($1, (SELECT id FROM tasks WHERE display_id = $2 AND user_id = $3), $4, $5, $3, $6)',
        ['Created', `T${101 + i}`, userId, t.title, t.cat, new Date(today.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000)]
      );
    }

    res.json({ success: true, tasksImported: demoTasks.length });
  } catch (err) {
    console.error('Import demo error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
