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

describe("Tasks API", () => {
  let cookie = "";
  let taskId: number;

  beforeAll(async () => {
    const res = await request("/api/auth/guest", { method: "POST" });
    cookie = getCookie(res);
  });

  describe("POST /api/tasks", () => {
    it("should create a task", async () => {
      const res = await request("/api/tasks", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          title: "Test Task",
          description: "Test description",
          priority: "High",
          status: "Todo",
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.title).toBe("Test Task");
      expect(data.priority).toBe("High");
      expect(data.status).toBe("Todo");
      expect(data.display_id).toBeDefined();
      taskId = data.id;
    });

    it("should reject title shorter than 3 characters", async () => {
      const res = await request("/api/tasks", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ title: "ab" }),
      });
      expect(res.status).toBe(400);
    });

    it("should reject unauthenticated requests", async () => {
      const res = await request("/api/tasks", {
        method: "POST",
        body: JSON.stringify({ title: "Test Task" }),
      });
      expect(res.status).toBe(401);
    });

    it("should create a task with due date and recurring rule", async () => {
      const res = await request("/api/tasks", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          title: "Recurring Task",
          due_date: "2026-03-01",
          recurring_rule: "Weekly",
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.recurring_rule).toBe("Weekly");
    });

    it("should set default values", async () => {
      const res = await request("/api/tasks", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ title: "Defaults Test" }),
      });
      const data = await res.json();
      expect(data.priority).toBe("Medium");
      expect(data.status).toBe("Todo");
      expect(data.recurring_rule).toBe("None");
    });
  });

  describe("GET /api/tasks", () => {
    it("should list tasks", async () => {
      const res = await request("/api/tasks", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThanOrEqual(1);
    });

    it("should filter by status", async () => {
      const res = await request("/api/tasks?status=Todo", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data.every((t: any) => t.status === "Todo")).toBe(true);
    });

    it("should filter by priority", async () => {
      const res = await request("/api/tasks?priority=High", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data.every((t: any) => t.priority === "High")).toBe(true);
    });

    it("should sort by due date", async () => {
      const res = await request("/api/tasks?sort=due_date_asc", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
    });

    it("should not include archived tasks by default", async () => {
      const res = await request("/api/tasks", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const data = await res.json();
      expect(data.every((t: any) => !t.archived)).toBe(true);
    });
  });

  describe("GET /api/tasks/:id", () => {
    it("should get a specific task", async () => {
      const res = await request(`/api/tasks/${taskId}`, {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.id).toBe(taskId);
      expect(data.title).toBe("Test Task");
    });

    it("should return 404 for non-existent task", async () => {
      const res = await request("/api/tasks/999999", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(404);
    });
  });

  describe("PUT /api/tasks/:id", () => {
    it("should update a task", async () => {
      const res = await request(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          title: "Updated Task",
          status: "In Progress",
          priority: "Low",
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.title).toBe("Updated Task");
      expect(data.status).toBe("In Progress");
      expect(data.priority).toBe("Low");
    });
  });

  describe("POST /api/tasks/:id/duplicate", () => {
    it("should duplicate a task", async () => {
      const res = await request(`/api/tasks/${taskId}/duplicate`, {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.title).toContain("Updated Task");
      expect(data.id).not.toBe(taskId);
    });
  });

  describe("POST /api/tasks/:id/archive", () => {
    it("should archive a task", async () => {
      const res = await request(`/api/tasks/${taskId}/archive`, {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);

      const listRes = await request("/api/tasks?archived=true", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const archived = await listRes.json();
      expect(archived.some((t: any) => t.id === taskId)).toBe(true);
    });
  });

  describe("POST /api/tasks/:id/unarchive", () => {
    it("should unarchive a task", async () => {
      const res = await request(`/api/tasks/${taskId}/unarchive`, {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);

      const getRes = await request(`/api/tasks/${taskId}`, {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      const task = await getRes.json();
      expect(task.archived).toBe(false);
    });
  });

  describe("POST /api/tasks/bulk-action", () => {
    let bulkTaskIds: number[] = [];

    beforeAll(async () => {
      for (let i = 0; i < 3; i++) {
        const res = await request("/api/tasks", {
          method: "POST",
          headers: { Cookie: `taskflow-session=${cookie}` },
          body: JSON.stringify({ title: `Bulk Task ${i}` }),
        });
        const data = await res.json();
        bulkTaskIds.push(data.id);
      }
    });

    it("should change status in bulk", async () => {
      const res = await request("/api/tasks/bulk-action", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          taskIds: bulkTaskIds,
          action: "change_status",
          value: "Done",
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.updated).toBe(3);
    });

    it("should change priority in bulk", async () => {
      const res = await request("/api/tasks/bulk-action", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          taskIds: bulkTaskIds,
          action: "change_priority",
          value: "High",
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.updated).toBe(3);
    });

    it("should archive in bulk", async () => {
      const res = await request("/api/tasks/bulk-action", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          taskIds: bulkTaskIds,
          action: "archive",
        }),
      });
      expect(res.status).toBe(200);
    });

    it("should delete in bulk", async () => {
      const res = await request("/api/tasks/bulk-action", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          taskIds: bulkTaskIds,
          action: "delete",
        }),
      });
      expect(res.status).toBe(200);
    });

    it("should reject empty task IDs", async () => {
      const res = await request("/api/tasks/bulk-action", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({ taskIds: [], action: "archive" }),
      });
      expect(res.status).toBe(400);
    });

    it("should reject invalid status value", async () => {
      const res = await request("/api/tasks/bulk-action", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${cookie}` },
        body: JSON.stringify({
          taskIds: [taskId],
          action: "change_status",
          value: "Invalid",
        }),
      });
      expect(res.status).toBe(400);
    });
  });

  describe("POST /api/tasks/import-demo", () => {
    it("should import demo tasks", async () => {
      const freshRes = await request("/api/auth/guest", { method: "POST" });
      const freshCookie = getCookie(freshRes);

      const res = await request("/api/tasks/import-demo", {
        method: "POST",
        headers: { Cookie: `taskflow-session=${freshCookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.tasksImported).toBeGreaterThan(0);
    });
  });

  describe("GET /api/tasks/stats", () => {
    it("should return task statistics", async () => {
      const res = await request("/api/tasks/stats", {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty("total");
      expect(data).toHaveProperty("inProgress");
      expect(data).toHaveProperty("completed");
      expect(data).toHaveProperty("overdue");
    });
  });

  describe("DELETE /api/tasks/:id", () => {
    it("should delete a task", async () => {
      const res = await request(`/api/tasks/${taskId}`, {
        method: "DELETE",
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(res.status).toBe(200);

      const getRes = await request(`/api/tasks/${taskId}`, {
        headers: { Cookie: `taskflow-session=${cookie}` },
      });
      expect(getRes.status).toBe(404);
    });
  });
});
