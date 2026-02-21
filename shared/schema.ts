import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("student"),
  status: text("status").notNull().default("setup"),
  name: text("name"),
  age: integer("age"),
  interest: text("interest"),
  reason: text("reason"),
  appliedAt: timestamp("applied_at"),
});

export const scheduleItems = pgTable("schedule_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  time: text("time").notNull(),
  event: text("event").notNull(),
  type: text("type").notNull(),
});

export const assignments = pgTable("assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  dueDate: text("due_date").notNull(),
  progress: integer("progress").notNull().default(0),
});

export const notices = pgTable("notices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const profileSchema = z.object({
  name: z.string().min(1),
  age: z.number().min(5).max(100),
  interest: z.string().min(1),
  reason: z.string().optional(),
});

export const insertScheduleSchema = createInsertSchema(scheduleItems).pick({
  time: true,
  event: true,
  type: true,
});

export const insertAssignmentSchema = createInsertSchema(assignments).pick({
  title: true,
  dueDate: true,
  progress: true,
});

export const insertNoticeSchema = createInsertSchema(notices).pick({
  message: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type ScheduleItem = typeof scheduleItems.$inferSelect;
export type InsertScheduleItem = z.infer<typeof insertScheduleSchema>;
export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type Notice = typeof notices.$inferSelect;
export type InsertNotice = z.infer<typeof insertNoticeSchema>;
