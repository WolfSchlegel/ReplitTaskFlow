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
    .send({ name: 'Task User', email: 'tasks@test.com', password: 'password123' });
});

describe('Tasks API', () => {
  describe('POST /api/tasks', () => {
    it('should create a task with valid data', async () => {
      const res = await agent.post('/api/tasks').send({
        title: 'Test Task',
        priority: 'High',
        status: 'Todo',
        due_date: '2026-03-01'
      });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Test Task');
      expect(res.body.priority).toBe('High');
      expect(res.body.display_id).toBeDefined();
    });

    it('should reject title shorter than 3 characters', async () => {
      const res = await agent.post('/api/tasks').send({ title: 'ab' });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/3 characters/);
    });

    it('should reject invalid priority', async () => {
      const res = await agent.post('/api/tasks').send({
        title: 'Test Task',
        priority: 'Invalid'
      });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/priority/i);
    });

    it('should reject invalid status', async () => {
      const res = await agent.post('/api/tasks').send({
        title: 'Test Task',
        status: 'Unknown'
      });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/status/i);
    });

    it('should reject invalid recurring rule', async () => {
      const res = await agent.post('/api/tasks').send({
        title: 'Test Task',
        recurring_rule: 'Biweekly'
      });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/recurring/i);
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      await agent.post('/api/tasks').send({ title: 'High Priority', priority: 'High', status: 'Todo' });
      await agent.post('/api/tasks').send({ title: 'Low Priority', priority: 'Low', status: 'Done' });
      await agent.post('/api/tasks').send({ title: 'Medium Task', priority: 'Medium', status: 'In Progress' });
    });

    it('should list all tasks', async () => {
      const res = await agent.get('/api/tasks');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(3);
    });

    it('should filter by status', async () => {
      const res = await agent.get('/api/tasks?status=Done');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('Low Priority');
    });

    it('should filter by priority', async () => {
      const res = await agent.get('/api/tasks?priority=High');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].title).toBe('High Priority');
    });

    it('should sort by priority descending by default', async () => {
      const res = await agent.get('/api/tasks');
      expect(res.body[0].priority).toBe('High');
    });
  });

  describe('GET /api/tasks/stats', () => {
    beforeEach(async () => {
      await agent.post('/api/tasks').send({ title: 'Task A', status: 'Todo' });
      await agent.post('/api/tasks').send({ title: 'Task B', status: 'In Progress' });
      await agent.post('/api/tasks').send({ title: 'Task C', status: 'Done' });
    });

    it('should return correct stats', async () => {
      const res = await agent.get('/api/tasks/stats');
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(3);
      expect(res.body.inProgress).toBe(1);
      expect(res.body.completed).toBe(1);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    let taskId;

    beforeEach(async () => {
      const res = await agent.post('/api/tasks').send({ title: 'Update Me', priority: 'Low' });
      taskId = res.body.id;
    });

    it('should update a task', async () => {
      const res = await agent.put(`/api/tasks/${taskId}`).send({
        title: 'Updated Task',
        priority: 'High',
        status: 'In Progress'
      });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated Task');
      expect(res.body.priority).toBe('High');
    });

    it('should return 404 for non-existent task', async () => {
      const res = await agent.put('/api/tasks/99999').send({
        title: 'Does Not Exist',
        priority: 'High'
      });
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/tasks/:id/duplicate', () => {
    it('should duplicate a task', async () => {
      const created = await agent.post('/api/tasks').send({ title: 'Original Task' });
      const res = await agent.post(`/api/tasks/${created.body.id}/duplicate`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Original Task (Copy)');
      expect(res.body.status).toBe('Todo');
    });
  });

  describe('POST /api/tasks/:id/archive and unarchive', () => {
    let taskId;

    beforeEach(async () => {
      const res = await agent.post('/api/tasks').send({ title: 'Archive Me' });
      taskId = res.body.id;
    });

    it('should archive a task', async () => {
      const res = await agent.post(`/api/tasks/${taskId}/archive`);
      expect(res.status).toBe(200);
      expect(res.body.archived).toBe(true);
    });

    it('should unarchive a task', async () => {
      await agent.post(`/api/tasks/${taskId}/archive`);
      const res = await agent.post(`/api/tasks/${taskId}/unarchive`);
      expect(res.status).toBe(200);
      expect(res.body.archived).toBe(false);
    });

    it('should show archived tasks with filter', async () => {
      await agent.post(`/api/tasks/${taskId}/archive`);
      const res = await agent.get('/api/tasks?archived=true');
      expect(res.body.length).toBe(1);
      const active = await agent.get('/api/tasks');
      expect(active.body.length).toBe(0);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete a task', async () => {
      const created = await agent.post('/api/tasks').send({ title: 'Delete Me' });
      const res = await agent.delete(`/api/tasks/${created.body.id}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      const list = await agent.get('/api/tasks');
      expect(list.body.length).toBe(0);
    });
  });

  describe('POST /api/tasks/bulk-action', () => {
    let taskIds;

    beforeEach(async () => {
      const t1 = await agent.post('/api/tasks').send({ title: 'Bulk Task 1', status: 'Todo' });
      const t2 = await agent.post('/api/tasks').send({ title: 'Bulk Task 2', status: 'Todo' });
      const t3 = await agent.post('/api/tasks').send({ title: 'Bulk Task 3', status: 'Todo' });
      taskIds = [t1.body.id, t2.body.id, t3.body.id];
    });

    it('should change status in bulk', async () => {
      const res = await agent.post('/api/tasks/bulk-action').send({
        taskIds,
        action: 'change_status',
        value: 'Done'
      });
      expect(res.status).toBe(200);
      expect(res.body.updated).toBe(3);
      const stats = await agent.get('/api/tasks/stats');
      expect(stats.body.completed).toBe(3);
    });

    it('should change priority in bulk', async () => {
      const res = await agent.post('/api/tasks/bulk-action').send({
        taskIds,
        action: 'change_priority',
        value: 'High'
      });
      expect(res.status).toBe(200);
      const list = await agent.get('/api/tasks');
      expect(list.body.every(t => t.priority === 'High')).toBe(true);
    });

    it('should archive in bulk', async () => {
      const res = await agent.post('/api/tasks/bulk-action').send({
        taskIds,
        action: 'archive'
      });
      expect(res.status).toBe(200);
      const active = await agent.get('/api/tasks');
      expect(active.body.length).toBe(0);
    });

    it('should delete in bulk', async () => {
      const res = await agent.post('/api/tasks/bulk-action').send({
        taskIds,
        action: 'delete'
      });
      expect(res.status).toBe(200);
      const all = await agent.get('/api/tasks');
      expect(all.body.length).toBe(0);
    });

    it('should reject empty taskIds', async () => {
      const res = await agent.post('/api/tasks/bulk-action').send({
        taskIds: [],
        action: 'archive'
      });
      expect(res.status).toBe(400);
    });

    it('should reject invalid action', async () => {
      const res = await agent.post('/api/tasks/bulk-action').send({
        taskIds,
        action: 'invalid_action'
      });
      expect(res.status).toBe(400);
    });
  });

  describe('Authentication required', () => {
    it('should reject unauthenticated task list', async () => {
      const res = await request(app).get('/api/tasks');
      expect(res.status).toBe(401);
    });

    it('should reject unauthenticated task create', async () => {
      const res = await request(app).post('/api/tasks').send({ title: 'No Auth' });
      expect(res.status).toBe(401);
    });
  });
});
