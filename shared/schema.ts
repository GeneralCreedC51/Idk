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
  activeUntil: timestamp("active_until"),
  accountFor: text("account_for").default("self"),
  parentName: text("parent_name"),
  parentContact: text("parent_contact"),
  childName: text("child_name"),
  childAge: integer("child_age"),
  chatRole: text("chat_role").default("Cadet"),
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

export const textChannels = pgTable("text_channels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  visibility: text("visibility").notNull().default("public"),
  allowedRoles: text("allowed_roles").array().default(sql`'{}'::text[]`),
  allowedUserIds: text("allowed_user_ids").array().default(sql`'{}'::text[]`),
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  username: text("username").notNull(),
  role: text("role").notNull().default("student"),
  message: text("message").notNull(),
  imageUrl: text("image_url"),
  channelId: varchar("channel_id"),
  replyToId: varchar("reply_to_id"),
  replyToUsername: text("reply_to_username"),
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

export const privateMessages = pgTable("private_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull(),
  receiverId: varchar("receiver_id").notNull(),
  senderUsername: text("sender_username").notNull(),
  senderRole: text("sender_role").notNull(),
  message: text("message").notNull(),
  imageUrl: text("image_url"),
  replyToId: varchar("reply_to_id"),
  replyToUsername: text("reply_to_username"),
  read: boolean("read").default(false),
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
  accountFor: z.enum(["self", "child"]),
  parentName: z.string().optional(),
  parentContact: z.string().optional(),
  childName: z.string().optional(),
  childAge: z.number().min(3).max(18).optional(),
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
  imageUrl: z.string().optional(),
  channelId: z.string().optional(),
  replyToId: z.string().optional(),
  replyToUsername: z.string().optional(),
});

export const insertTextChannelSchema = z.object({
  name: z.string().min(1).max(100),
  visibility: z.enum(["public", "private"]),
  allowedRoles: z.array(z.string()).optional(),
  allowedUserIds: z.array(z.string()).optional(),
});

export const insertChannelSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(["video", "voice"]),
  url: z.string().url("Must be a valid URL"),
});

export const insertPrivateMessageSchema = z.object({
  receiverId: z.string().min(1),
  message: z.string().min(1).max(1000),
  imageUrl: z.string().optional(),
  replyToId: z.string().optional(),
  replyToUsername: z.string().optional(),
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
export type PrivateMessage = typeof privateMessages.$inferSelect;
export type TextChannel = typeof textChannels.$inferSelect;
