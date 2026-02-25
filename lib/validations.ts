import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const taskSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters")
    .max(500, "Title must not exceed 500 characters"),
  description: z.string().optional().default(""),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  status: z.enum(["Todo", "In Progress", "On Hold", "Done"]).default("Todo"),
  due_date: z
    .string()
    .refine((val) => !val || !isNaN(Date.parse(val)), "Due date must be a valid date")
    .optional()
    .nullable(),
  recurring_rule: z.enum(["None", "Daily", "Weekly", "Monthly", "Yearly"]).default("None"),
  category_path: z.string().optional().default(""),
});

export const bulkActionSchema = z.object({
  taskIds: z.array(z.number()).min(1, "No tasks selected"),
  action: z.enum(["change_status", "change_priority", "archive", "delete"]),
  value: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  path: z.string().min(1, "Path is required"),
  parent_id: z.number().nullable().optional(),
  color: z.string().default("#6366f1"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type TaskInput = z.infer<typeof taskSchema>;
export type BulkActionInput = z.infer<typeof bulkActionSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
