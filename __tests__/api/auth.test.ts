const BASE = "http://localhost:5000";

async function request(url: string, options: RequestInit = {}) {
  return fetch(BASE + url, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
}

function getCookie(res: Response): string {
  const setCookie = res.headers.getSetCookie?.() || [];
  for (const c of setCookie) {
    const match = c.match(/taskflow-session=([^;]+)/);
    if (match) return match[1];
  }
  return "";
}

describe("Auth API", () => {
  let cookie = "";
  const testEmail = `test_${Date.now()}@test.com`;

  describe("POST /api/auth/register", () => {
    it("should register a new user", async () => {
      const res = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name: "Test User", email: testEmail, password: "password123" }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user).toBeDefined();
      expect(data.user.name).toBe("Test User");
      expect(data.user.email).toBe(testEmail);
      expect(data.user.onboarding_completed).toBe(false);
      cookie = getCookie(res);
    });

    it("should reject duplicate email", async () => {
      const res = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name: "Test2", email: testEmail, password: "password123" }),
      });
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error).toContain("already registered");
    });

    it("should validate required fields", async () => {
      const res = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name: "", email: "bad", password: "12" }),
      });
      expect(res.status).toBe(400);
    });

    it("should reject short password", async () => {
      const res = await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name: "Test", email: "new@test.com", password: "ab" }),
      });
      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login with valid credentials", async () => {
      const res = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: testEmail, password: "password123" }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user.email).toBe(testEmail);
      cookie = getCookie(res);
    });

    it("should reject invalid password", async () => {
      const res = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: testEmail, password: "wrongpassword" }),
      });
      expect(res.status).toBe(401);
    });

    it("should reject non-existent email", async () => {
      const res = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "nonexistent@test.com", password: "password123" }),
      });
      expect(res.status).toBe(401);
    });

    it("should validate input format", async () => {
      const res = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "not-an-email", password: "" }),
      });
      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/auth/me", () => {
    it("should return current user when authenticated", async () => {
      const res = await request("/api/auth/me", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user.email).toBe(testEmail);
    });

    it("should return 401 when not authenticated", async () => {
      const res = await request("/api/auth/me");
      expect(res.status).toBe(401);
    });
  });

  describe("POST /api/auth/guest", () => {
    it("should create a guest user", async () => {
      const res = await request("/api/auth/guest", { method: "POST" });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.user.name).toBe("Guest User");
      expect(data.user.email).toContain("guest_");
      expect(data.user.email).toContain("@taskflow.app");
    });
  });

  describe("POST /api/auth/logout", () => {
    it("should log out the user", async () => {
      const res = await request("/api/auth/logout", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
    });
  });

  describe("POST /api/auth/complete-onboarding", () => {
    it("should mark onboarding as completed", async () => {
      const loginRes = await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: testEmail, password: "password123" }),
      });
      const freshCookie = getCookie(loginRes);

      const res = await request("/api/auth/complete-onboarding", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${freshCookie}` },
      });
      expect(res.status).toBe(200);

      const meRes = await request("/api/auth/me", {
        headers: { Cookie: `taskflow-session=${freshCookie}` },
      });
      const meData = await meRes.json();
      expect(meData.user.onboarding_completed).toBe(true);
    });
  });
});
