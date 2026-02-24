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
    .send({ name: 'Cat User', email: 'cats@test.com', password: 'password123' });
});

describe('Categories API', () => {
  describe('POST /api/categories', () => {
    it('should create a category', async () => {
      const res = await agent.post('/api/categories').send({
        name: 'Work',
        path: 'Work',
        color: '#6366f1'
      });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Work');
      expect(res.body.path).toBe('Work');
    });

    it('should reject missing name', async () => {
      const res = await agent.post('/api/categories').send({ path: 'Test' });
      expect(res.status).toBe(400);
    });

    it('should reject missing path', async () => {
      const res = await agent.post('/api/categories').send({ name: 'Test' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/categories', () => {
    beforeEach(async () => {
      await agent.post('/api/categories').send({ name: 'Work', path: 'Work' });
      await agent.post('/api/categories').send({ name: 'Personal', path: 'Personal' });
    });

    it('should list all categories', async () => {
      const res = await agent.get('/api/categories');
      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);
    });
  });

  describe('PUT /api/categories/:id', () => {
    it('should update a category', async () => {
      const created = await agent.post('/api/categories').send({ name: 'Old', path: 'Old' });
      const res = await agent.put(`/api/categories/${created.body.id}`).send({
        name: 'Updated',
        color: '#ff0000'
      });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated');
    });

    it('should return 404 for non-existent category', async () => {
      const res = await agent.put('/api/categories/99999').send({ name: 'Nope' });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/categories/:id', () => {
    it('should delete a category', async () => {
      const created = await agent.post('/api/categories').send({ name: 'Del', path: 'Del' });
      const res = await agent.delete(`/api/categories/${created.body.id}`);
      expect(res.status).toBe(200);
      const list = await agent.get('/api/categories');
      expect(list.body.length).toBe(0);
    });
  });

  describe('POST /api/categories/:id/mark-all-done', () => {
    it('should mark all tasks in category as done', async () => {
      const cat = await agent.post('/api/categories').send({ name: 'Proj', path: 'Proj' });
      await agent.post('/api/tasks').send({ title: 'Task A', status: 'Todo', category_path: 'Proj' });
      await agent.post('/api/tasks').send({ title: 'Task B', status: 'In Progress', category_path: 'Proj' });
      const res = await agent.post(`/api/categories/${cat.body.id}/mark-all-done`);
      expect(res.status).toBe(200);
    });
  });

  describe('POST /api/categories/:id/change-status', () => {
    it('should change status of all tasks in category', async () => {
      const cat = await agent.post('/api/categories').send({ name: 'Work', path: 'Work' });
      await agent.post('/api/tasks').send({ title: 'Task X', status: 'Todo', category_path: 'Work' });
      const res = await agent.post(`/api/categories/${cat.body.id}/change-status`).send({ status: 'On Hold' });
      expect(res.status).toBe(200);
    });
  });

  describe('Authentication required', () => {
    it('should reject unauthenticated requests', async () => {
      const res = await request(app).get('/api/categories');
      expect(res.status).toBe(401);
    });
  });
});
