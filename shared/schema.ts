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
  paymentConfirmed: boolean("payment_confirmed").default(false),
  paymentCode: text("payment_code"),
  paymentDate: timestamp("payment_date"),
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

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  username: text("username").notNull(),
  role: text("role").notNull().default("student"),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const channels = pgTable("channels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull().default("video"),
  url: text("url").notNull(),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const usernameSchema = z.string()
  .min(3, "Username must be at least 3 characters")
  .max(20, "Username must be at most 20 characters")
  .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores");

export const passwordSchema = z.string()
  .min(6, "Password must be at least 6 characters")
  .max(100, "Password must be at most 100 characters");

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
}).extend({
  username: usernameSchema,
  password: passwordSchema,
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

export const insertChatMessageSchema = z.object({
  message: z.string().min(1).max(1000),
});

export const insertChannelSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(["video", "voice"]),
  url: z.string().url("Must be a valid URL"),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type ScheduleItem = typeof scheduleItems.$inferSelect;
export type InsertScheduleItem = z.infer<typeof insertScheduleSchema>;
export type Assignment = typeof assignments.$inferSelect;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type Notice = typeof notices.$inferSelect;
export type InsertNotice = z.infer<typeof insertNoticeSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type Channel = typeof channels.$inferSelect;
