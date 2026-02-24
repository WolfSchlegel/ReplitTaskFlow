const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const pool = require('./db');
const fs = require('fs');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const categoryRoutes = require('./routes/categories');
const dashboardRoutes = require('./routes/dashboard');
const searchRoutes = require('./routes/search');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use(session({
  store: new PgSession({ pool, tableName: 'session' }),
  secret: process.env.SESSION_SECRET || 'taskflow-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 30 * 24 * 60 * 60 * 1000, secure: false, httpOnly: true, sameSite: 'lax' }
}));

app.use(express.static(path.join(__dirname, '../client/dist')));

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/search', searchRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

async function processRecurringTasks() {
  try {
    const result = await pool.query(
      `SELECT * FROM tasks WHERE recurring_rule != 'None' AND status = 'Done' AND archived = false AND due_date < CURRENT_DATE`
    );
    for (const task of result.rows) {
      let nextDue = new Date(task.due_date);
      const today = new Date();
      today.setHours(0,0,0,0);
      while (nextDue < today) {
        switch (task.recurring_rule) {
          case 'Daily': nextDue.setDate(nextDue.getDate() + 1); break;
          case 'Weekly': nextDue.setDate(nextDue.getDate() + 7); break;
          case 'Monthly': nextDue.setMonth(nextDue.getMonth() + 1); break;
          case 'Yearly': nextDue.setFullYear(nextDue.getFullYear() + 1); break;
        }
      }
      await pool.query(
        `UPDATE tasks SET status = 'Todo', due_date = $1, updated_at = NOW() WHERE id = $2`,
        [nextDue.toISOString().split('T')[0], task.id]
      );
      await pool.query(
        `INSERT INTO activity_log (action, task_id, task_title, category_path, user_id) VALUES ($1, $2, $3, $4, $5)`,
        ['Recurring reset', task.id, task.title, task.category_path || '', task.user_id]
      );
    }
    if (result.rows.length > 0) {
      console.log(`Processed ${result.rows.length} recurring tasks`);
    }
  } catch (err) {
    console.error('Recurring task processing error:', err);
  }
}

async function initDB() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);
  console.log('Database schema initialized');
}

const PORT = 5000;
initDB().then(async () => {
  await processRecurringTasks();
  setInterval(processRecurringTasks, 60 * 60 * 1000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TaskFlow server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});
