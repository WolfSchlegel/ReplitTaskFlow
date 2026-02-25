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

describe("Categories API", () => {
  let cookie = "";
  let categoryId: number;

  beforeAll(async () => {
    const res = await request("/api/auth/guest", { method: "POST" });
    cookie = getCookie(res);
  });

  describe("POST /api/categories", () => {
    it("should create a category", async () => {
      const res = await request("/api/categories", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ name: "Work", path: "Work", color: "#3b82f6" }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.name).toBe("Work");
      expect(data.path).toBe("Work");
      expect(data.color).toBe("#3b82f6");
      categoryId = data.id;
    });

    it("should create a sub-category", async () => {
      const res = await request("/api/categories", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          name: "Frontend",
          path: "Work / Frontend",
          parent_id: categoryId,
          color: "#10b981",
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.parent_id).toBe(categoryId);
      expect(data.path).toBe("Work / Frontend");
    });

    it("should reject missing name", async () => {
      const res = await request("/api/categories", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ path: "Test" }),
      });
      expect(res.status).toBe(400);
    });

    it("should reject missing path", async () => {
      const res = await request("/api/categories", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ name: "Test" }),
      });
      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/categories", () => {
    it("should list categories", async () => {
      const res = await request("/api/categories", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThanOrEqual(1);
    });

    it("should include task count", async () => {
      const res = await request("/api/categories", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data[0]).toHaveProperty("task_count");
    });

    it("should reject unauthenticated request", async () => {
      const res = await request("/api/categories");
      expect(res.status).toBe(401);
    });
  });

  describe("PUT /api/categories/:id", () => {
    it("should update a category", async () => {
      const res = await request(`/api/categories/${categoryId}`, {
        method: "PUT",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ name: "Work Updated", color: "#ef4444" }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.name).toBe("Work Updated");
    });

    it("should reject empty name", async () => {
      const res = await request(`/api/categories/${categoryId}`, {
        method: "PUT",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ name: "", color: "#ef4444" }),
      });
      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/categories/:id/archive", () => {
    it("should archive a category", async () => {
      const res = await request(`/api/categories/${categoryId}/archive`, {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
    });
  });

  describe("DELETE /api/categories/:id", () => {
    it("should delete a category", async () => {
      const createRes = await request("/api/categories", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ name: "ToDelete", path: "ToDelete" }),
      });
      const created = await createRes.json();

      const res = await request(`/api/categories/${created.id}`, {
        method: "DELETE",
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
    });
  });
});
