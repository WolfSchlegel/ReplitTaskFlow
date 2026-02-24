const express = require('express');
const session = require('express-session');
const pool = require('../db');
const fs = require('fs');
const path = require('path');

const authRoutes = require('../routes/auth');
const taskRoutes = require('../routes/tasks');
const categoryRoutes = require('../routes/categories');
const dashboardRoutes = require('../routes/dashboard');
const searchRoutes = require('../routes/search');

function createApp() {
  const app = express();
  app.use(express.json());

  app.use(session({
    secret: 'test-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
  }));

  app.use('/api/auth', authRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/search', searchRoutes);

  return app;
}

async function setupTestDB() {
  const schema = fs.readFileSync(path.join(__dirname, '../schema.sql'), 'utf8');
  await pool.query(schema);
}

async function cleanupTestDB() {
  await pool.query('DELETE FROM activity_log');
  await pool.query('DELETE FROM tasks');
  await pool.query('DELETE FROM categories');
  await pool.query('DELETE FROM users');
}

async function closePool() {
  await pool.end();
}

module.exports = { createApp, setupTestDB, cleanupTestDB, closePool, pool };
