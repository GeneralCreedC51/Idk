import { 
  type User, type InsertUser, 
  type ScheduleItem, type InsertScheduleItem,
  type Assignment, type InsertAssignment,
  type Notice, type InsertNotice,
  users, scheduleItems, assignments, notices 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProfile(id: string, data: { name: string; age: number; interest: string; reason?: string }): Promise<User>;
  updateUserStatus(id: string, status: string): Promise<User>;
  getApplicants(): Promise<User[]>;
  getActiveStudents(): Promise<User[]>;
  getAllStudents(): Promise<User[]>;

  getScheduleItems(): Promise<ScheduleItem[]>;
  createScheduleItem(item: InsertScheduleItem): Promise<ScheduleItem>;
  deleteScheduleItem(id: string): Promise<void>;

  getAssignments(): Promise<Assignment[]>;
  createAssignment(item: InsertAssignment): Promise<Assignment>;
  deleteAssignment(id: string): Promise<void>;

  getNotices(): Promise<Notice[]>;
  createNotice(item: InsertNotice): Promise<Notice>;
  deleteNotice(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserProfile(id: string, data: { name: string; age: number; interest: string; reason?: string }): Promise<User> {
    const [user] = await db.update(users).set({
      name: data.name,
      age: data.age,
      interest: data.interest,
      reason: data.reason,
      status: "pending",
      appliedAt: new Date(),
    }).where(eq(users.id, id)).returning();
    return user;
  }

  async updateUserStatus(id: string, status: string): Promise<User> {
    const [user] = await db.update(users).set({ status }).where(eq(users.id, id)).returning();
    return user;
  }

  async getApplicants(): Promise<User[]> {
    return db.select().from(users).where(eq(users.role, "student"));
  }

  async getActiveStudents(): Promise<User[]> {
    const allStudents = await db.select().from(users).where(eq(users.role, "student"));
    return allStudents.filter((s: User) => s.status === "active");
  }

  async getAllStudents(): Promise<User[]> {
    return db.select().from(users).where(eq(users.role, "student"));
  }

  async getScheduleItems(): Promise<ScheduleItem[]> {
    return db.select().from(scheduleItems);
  }

  async createScheduleItem(item: InsertScheduleItem): Promise<ScheduleItem> {
    const [created] = await db.insert(scheduleItems).values(item).returning();
    return created;
  }

  async deleteScheduleItem(id: string): Promise<void> {
    await db.delete(scheduleItems).where(eq(scheduleItems.id, id));
  }

  async getAssignments(): Promise<Assignment[]> {
    return db.select().from(assignments);
  }

  async createAssignment(item: InsertAssignment): Promise<Assignment> {
    const [created] = await db.insert(assignments).values(item).returning();
    return created;
  }

  async deleteAssignment(id: string): Promise<void> {
    await db.delete(assignments).where(eq(assignments.id, id));
  }

  async getNotices(): Promise<Notice[]> {
    return db.select().from(notices).orderBy(desc(notices.createdAt));
  }

  async createNotice(item: InsertNotice): Promise<Notice> {
    const [created] = await db.insert(notices).values(item).returning();
    return created;
  }

  async deleteNotice(id: string): Promise<void> {
    await db.delete(notices).where(eq(notices.id, id));
  }
}

export const storage = new DatabaseStorage();
