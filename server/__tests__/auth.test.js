const request = require('supertest');
const { createApp, setupTestDB, cleanupTestDB, closePool } = require('./setup');

let app;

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
});

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test User', email: 'test@test.com', password: 'password123' });
      expect(res.status).toBe(200);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.name).toBe('Test User');
      expect(res.body.user.email).toBe('test@test.com');
      expect(res.body.user.onboarding_completed).toBe(false);
    });

    it('should reject missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test User' });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/required/i);
    });

    it('should reject short passwords', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'test@test.com', password: '123' });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/6 characters/);
    });

    it('should reject duplicate emails', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'User1', email: 'dup@test.com', password: 'password123' });
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'User2', email: 'dup@test.com', password: 'password456' });
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/already registered/i);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Login User', email: 'login@test.com', password: 'password123' });
    });

    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@test.com', password: 'password123' });
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('login@test.com');
    });

    it('should reject invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@test.com', password: 'wrongpassword' });
      expect(res.status).toBe(401);
    });

    it('should reject non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@test.com', password: 'password123' });
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/auth/guest', () => {
    it('should create a guest user', async () => {
      const res = await request(app).post('/api/auth/guest');
      expect(res.status).toBe(200);
      expect(res.body.user.name).toBe('Guest User');
      expect(res.body.user.email).toContain('guest_');
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return 401 if not authenticated', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });

    it('should return user if authenticated', async () => {
      const agent = request.agent(app);
      await agent
        .post('/api/auth/register')
        .send({ name: 'Me User', email: 'me@test.com', password: 'password123' });
      const res = await agent.get('/api/auth/me');
      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('me@test.com');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should logout successfully', async () => {
      const agent = request.agent(app);
      await agent
        .post('/api/auth/register')
        .send({ name: 'Logout User', email: 'logout@test.com', password: 'password123' });
      const res = await agent.post('/api/auth/logout');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
