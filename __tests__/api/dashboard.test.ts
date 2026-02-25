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

describe("Dashboard API", () => {
  let cookie = "";

  beforeAll(async () => {
    const res = await request("/api/auth/guest", { method: "POST" });
    cookie = getCookie(res);

    await request("/api/tasks", {
      method: "POST",
      headers: { Cookie: `taskflow-session=${cookie}` },
      body: JSON.stringify({ title: "Dashboard Task 1", status: "Todo", priority: "High" }),
    });
    await request("/api/tasks", {
      method: "POST",
      headers: { Cookie: `taskflow-session=${cookie}` },
      body: JSON.stringify({ title: "Dashboard Task 2", status: "Done", priority: "Low" }),
    });
    await request("/api/tasks", {
      method: "POST",
      headers: { Cookie: `taskflow-session=${cookie}` },
      body: JSON.stringify({
        title: "Overdue Task",
        status: "Todo",
        due_date: "2025-01-01",
      }),
    });
  });

  describe("GET /api/dashboard", () => {
    it("should return dashboard data", async () => {
      const res = await request("/api/dashboard", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty("stats");
      expect(data).toHaveProperty("statusBreakdown");
      expect(data).toHaveProperty("recentActivity");
      expect(data).toHaveProperty("upcomingTasks");
    });

    it("should have correct stat fields", async () => {
      const res = await request("/api/dashboard", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data.stats).toHaveProperty("created");
      expect(data.stats).toHaveProperty("completed");
      expect(data.stats).toHaveProperty("overdue");
      expect(data.stats).toHaveProperty("onHold");
      expect(data.stats).toHaveProperty("createdChange");
      expect(data.stats).toHaveProperty("completedChange");
    });

    it("should count tasks correctly", async () => {
      const res = await request("/api/dashboard", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data.stats.created).toBeGreaterThanOrEqual(3);
      expect(data.stats.completed).toBeGreaterThanOrEqual(1);
      expect(data.stats.overdue).toBeGreaterThanOrEqual(1);
    });

    it("should include status breakdown", async () => {
      const res = await request("/api/dashboard", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(Array.isArray(data.statusBreakdown)).toBe(true);
      if (data.statusBreakdown.length > 0) {
        expect(data.statusBreakdown[0]).toHaveProperty("status");
        expect(data.statusBreakdown[0]).toHaveProperty("count");
      }
    });

    it("should include recent activity", async () => {
      const res = await request("/api/dashboard", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(Array.isArray(data.recentActivity)).toBe(true);
      expect(data.recentActivity.length).toBeGreaterThan(0);
      expect(data.recentActivity[0]).toHaveProperty("action");
      expect(data.recentActivity[0]).toHaveProperty("task_title");
    });

    it("should reject unauthenticated request", async () => {
      const res = await request("/api/dashboard");
      expect(res.status).toBe(401);
    });
  });
});

describe("Search API", () => {
  let cookie = "";

  beforeAll(async () => {
    const res = await request("/api/auth/guest", { method: "POST" });
    cookie = getCookie(res);

    await request("/api/tasks", {
      method: "POST",
      headers: { Cookie: `taskflow-session=${cookie}` },
      body: JSON.stringify({ title: "Searchable Alpha Task", priority: "High" }),
    });
    await request("/api/tasks", {
      method: "POST",
      headers: { Cookie: `taskflow-session=${cookie}` },
      body: JSON.stringify({ title: "Beta Item", priority: "Low" }),
    });
  });

  describe("GET /api/search", () => {
    it("should find tasks by title", async () => {
      const res = await request("/api/search?q=Alpha", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.length).toBeGreaterThanOrEqual(1);
      expect(data[0].title).toContain("Alpha");
    });

    it("should return empty for no matches", async () => {
      const res = await request("/api/search?q=zzzznonexistent", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data.length).toBe(0);
    });

    it("should return empty for empty query", async () => {
      const res = await request("/api/search?q=", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data.length).toBe(0);
    });

    it("should filter by priority", async () => {
      const res = await request("/api/search?q=Task&priority=High", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data.every((t: any) => t.priority === "High")).toBe(true);
    });
  });
});
