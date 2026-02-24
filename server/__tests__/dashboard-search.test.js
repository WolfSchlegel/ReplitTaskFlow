const request = require('supertest');
const { createApp, setupTestDB, cleanupTestDB, closePool } = require('./setup');

let app;
let agent;

beforeAll(async () => {
  await setupTestDB();
  app = createApp();
});

afterAll(async () => {
  await cleanupTestDB();
  await closePool();
});

beforeEach(async () => {
  await cleanupTestDB();
  agent = request.agent(app);
  await agent
    .post('/api/auth/register')
    .send({ name: 'Dash User', email: 'dash@test.com', password: 'password123' });
});

describe('Dashboard API', () => {
  it('should return dashboard data', async () => {
    await agent.post('/api/tasks').send({ title: 'Dash Task', status: 'Todo' });
    const res = await agent.get('/api/dashboard');
    expect(res.status).toBe(200);
    expect(res.body.stats).toBeDefined();
    expect(res.body.stats.created).toBeGreaterThanOrEqual(0);
    expect(res.body.statusBreakdown).toBeDefined();
    expect(res.body.recentActivity).toBeDefined();
    expect(res.body.upcomingTasks).toBeDefined();
  });

  it('should reject unauthenticated requests', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(401);
  });
});

describe('Search API', () => {
  beforeEach(async () => {
    await agent.post('/api/tasks').send({ title: 'Marketing Strategy', description: 'Plan Q1 campaigns', status: 'Todo' });
    await agent.post('/api/tasks').send({ title: 'Code Review', description: 'Review pull requests', status: 'In Progress' });
    await agent.post('/api/tasks').send({ title: 'Budget Report', description: 'Monthly financials', status: 'Done' });
  });

  it('should search tasks by title', async () => {
    const res = await agent.get('/api/search?q=Marketing');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe('Marketing Strategy');
  });

  it('should search tasks by description', async () => {
    const res = await agent.get('/api/search?q=pull requests');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe('Code Review');
  });

  it('should return empty for no match', async () => {
    const res = await agent.get('/api/search?q=nonexistent');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(0);
  });

  it('should return empty for empty query', async () => {
    const res = await agent.get('/api/search?q=');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(0);
  });

  it('should filter search by status', async () => {
    const res = await agent.get('/api/search?q=e&status=Done');
    expect(res.status).toBe(200);
    expect(res.body.every(t => t.status === 'Done')).toBe(true);
  });

  it('should reject unauthenticated requests', async () => {
    const res = await request(app).get('/api/search?q=test');
    expect(res.status).toBe(401);
  });
});
