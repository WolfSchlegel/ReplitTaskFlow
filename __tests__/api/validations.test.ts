import {
  registerSchema,
  loginSchema,
  taskSchema,
  bulkActionSchema,
  categorySchema,
} from "@/lib/validations";

describe("Zod Validation Schemas", () => {
  describe("registerSchema", () => {
    it("accepts valid input", () => {
      const result = registerSchema.safeParse({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty name", () => {
      const result = registerSchema.safeParse({
        name: "",
        email: "test@example.com",
        password: "password123",
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid email", () => {
      const result = registerSchema.safeParse({
        name: "Test",
        email: "not-email",
        password: "password123",
      });
      expect(result.success).toBe(false);
    });

    it("rejects short password", () => {
      const result = registerSchema.safeParse({
        name: "Test",
        email: "test@example.com",
        password: "12345",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("loginSchema", () => {
    it("accepts valid input", () => {
      const result = loginSchema.safeParse({
        email: "test@example.com",
        password: "password",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid email", () => {
      const result = loginSchema.safeParse({
        email: "bad",
        password: "password",
      });
      expect(result.success).toBe(false);
    });

    it("rejects empty password", () => {
      const result = loginSchema.safeParse({
        email: "test@example.com",
        password: "",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("taskSchema", () => {
    it("accepts valid input with all fields", () => {
      const result = taskSchema.safeParse({
        title: "Test Task",
        description: "A description",
        priority: "High",
        status: "Todo",
        due_date: "2026-01-01",
        recurring_rule: "Weekly",
        category_path: "Work / Dev",
      });
      expect(result.success).toBe(true);
    });

    it("accepts minimal input with defaults", () => {
      const result = taskSchema.safeParse({ title: "Min Task" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.priority).toBe("Medium");
        expect(result.data.status).toBe("Todo");
        expect(result.data.recurring_rule).toBe("None");
      }
    });

    it("rejects title shorter than 3 characters", () => {
      const result = taskSchema.safeParse({ title: "ab" });
      expect(result.success).toBe(false);
    });

    it("rejects title longer than 500 characters", () => {
      const result = taskSchema.safeParse({ title: "a".repeat(501) });
      expect(result.success).toBe(false);
    });

    it("rejects invalid priority", () => {
      const result = taskSchema.safeParse({ title: "Task", priority: "Critical" });
      expect(result.success).toBe(false);
    });

    it("rejects invalid status", () => {
      const result = taskSchema.safeParse({ title: "Task", status: "Blocked" });
      expect(result.success).toBe(false);
    });

    it("rejects invalid recurring rule", () => {
      const result = taskSchema.safeParse({ title: "Task", recurring_rule: "Hourly" });
      expect(result.success).toBe(false);
    });

    it("accepts all valid priorities", () => {
      for (const p of ["Low", "Medium", "High"]) {
        const result = taskSchema.safeParse({ title: "Task", priority: p });
        expect(result.success).toBe(true);
      }
    });

    it("accepts all valid statuses", () => {
      for (const s of ["Todo", "In Progress", "On Hold", "Done"]) {
        const result = taskSchema.safeParse({ title: "Task", status: s });
        expect(result.success).toBe(true);
      }
    });

    it("accepts all valid recurring rules", () => {
      for (const r of ["None", "Daily", "Weekly", "Monthly", "Yearly"]) {
        const result = taskSchema.safeParse({ title: "Task", recurring_rule: r });
        expect(result.success).toBe(true);
      }
    });
  });

  describe("bulkActionSchema", () => {
    it("accepts valid bulk action", () => {
      const result = bulkActionSchema.safeParse({
        taskIds: [1, 2, 3],
        action: "change_status",
        value: "Done",
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty task IDs", () => {
      const result = bulkActionSchema.safeParse({
        taskIds: [],
        action: "archive",
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid action", () => {
      const result = bulkActionSchema.safeParse({
        taskIds: [1],
        action: "invalid_action",
      });
      expect(result.success).toBe(false);
    });

    it("accepts all valid actions", () => {
      for (const a of ["change_status", "change_priority", "archive", "delete"]) {
        const result = bulkActionSchema.safeParse({ taskIds: [1], action: a });
        expect(result.success).toBe(true);
      }
    });
  });

  describe("categorySchema", () => {
    it("accepts valid input", () => {
      const result = categorySchema.safeParse({
        name: "Work",
        path: "Work",
        color: "#3b82f6",
      });
      expect(result.success).toBe(true);
    });

    it("rejects empty name", () => {
      const result = categorySchema.safeParse({ name: "", path: "Test" });
      expect(result.success).toBe(false);
    });

    it("rejects empty path", () => {
      const result = categorySchema.safeParse({ name: "Test", path: "" });
      expect(result.success).toBe(false);
    });

    it("sets default color", () => {
      const result = categorySchema.safeParse({ name: "Test", path: "Test" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.color).toBe("#6366f1");
      }
    });
  });
});
