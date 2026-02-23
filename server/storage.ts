import { 
  type User, type InsertUser, 
  type ScheduleItem, type InsertScheduleItem,
  type Assignment, type InsertAssignment,
  type Notice, type InsertNotice,
  type ChatMessage, type Channel, type PrivateMessage, type TextChannel,
  users, scheduleItems, assignments, notices, chatMessages, channels, privateMessages, textChannels 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, isNull } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProfile(id: string, data: { name: string; age: number; interest: string; reason?: string; accountFor: string; parentName?: string; parentContact?: string; childName?: string; childAge?: number }): Promise<User>;
  updateUserStatus(id: string, status: string): Promise<User>;
  unrejectUser(id: string): Promise<User>;
  deleteUser(id: string): Promise<void>;
  getApplicants(): Promise<User[]>;
  getActiveStudents(): Promise<User[]>;
  getAllStudents(): Promise<User[]>;
  updatePaymentInfo(id: string, paymentCode: string): Promise<User>;
  confirmPayment(id: string): Promise<User>;
  expireUser(id: string): Promise<User>;

  getScheduleItems(): Promise<ScheduleItem[]>;
  createScheduleItem(item: InsertScheduleItem): Promise<ScheduleItem>;
  deleteScheduleItem(id: string): Promise<void>;

  getAssignments(): Promise<Assignment[]>;
  createAssignment(item: InsertAssignment): Promise<Assignment>;
  deleteAssignment(id: string): Promise<void>;

  getNotices(): Promise<Notice[]>;
  createNotice(item: InsertNotice): Promise<Notice>;
  deleteNotice(id: string): Promise<void>;

  getChatMessages(limit?: number, channelId?: string | null): Promise<ChatMessage[]>;
  createChatMessage(msg: { userId: string; username: string; role: string; message: string; imageUrl?: string | null; channelId?: string | null; replyToId?: string | null; replyToUsername?: string | null }): Promise<ChatMessage>;
  deleteChatMessage(id: string): Promise<void>;

  getTextChannels(): Promise<TextChannel[]>;
  createTextChannel(channel: { name: string; visibility: string; allowedRoles?: string[]; allowedUserIds?: string[] }): Promise<TextChannel>;
  updateTextChannel(id: string, data: Partial<{ name: string; visibility: string; allowedRoles: string[]; allowedUserIds: string[] }>): Promise<TextChannel>;
  deleteTextChannel(id: string): Promise<void>;

  getChannels(): Promise<Channel[]>;
  createChannel(channel: { name: string; type: string; url: string }): Promise<Channel>;
  updateChannel(id: string, data: Partial<{ name: string; type: string; url: string; active: boolean }>): Promise<Channel>;
  deleteChannel(id: string): Promise<void>;

  getPrivateMessages(userId1: string, userId2: string): Promise<PrivateMessage[]>;
  createPrivateMessage(msg: { senderId: string; receiverId: string; senderUsername: string; senderRole: string; message: string; imageUrl?: string | null; replyToId?: string | null; replyToUsername?: string | null }): Promise<PrivateMessage>;
  markMessagesRead(receiverId: string, senderId: string): Promise<void>;
  getUnreadCount(userId: string): Promise<number>;
  getConversationList(userId: string): Promise<{ partnerId: string; partnerUsername: string; lastMessage: string; lastAt: Date | null; unread: number }[]>;
  updateUserChatRole(id: string, chatRole: string): Promise<User>;
  getChatMembers(): Promise<{ id: string; username: string; role: string; chatRole: string | null; status: string }[]>;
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

  async updateUserProfile(id: string, data: { name: string; age: number; interest: string; reason?: string; accountFor: string; parentName?: string; parentContact?: string; childName?: string; childAge?: number }): Promise<User> {
    const updateData: any = {
      interest: data.interest,
      reason: data.reason,
      status: "pending",
      appliedAt: new Date(),
      accountFor: data.accountFor,
    };

    if (data.accountFor === "child") {
      updateData.childName = data.childName || data.name;
      updateData.childAge = data.childAge || data.age;
      updateData.parentName = data.parentName;
      updateData.parentContact = data.parentContact;
      updateData.name = data.childName || data.name;
      updateData.age = data.childAge || data.age;
    } else {
      updateData.name = data.name;
      updateData.age = data.age;
    }

    const [user] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    return user;
  }

  async updateUserStatus(id: string, status: string): Promise<User> {
    const updateData: any = { status };
    if (status === "payment") {
      updateData.paymentConfirmed = false;
      updateData.paymentCode = null;
      updateData.activeUntil = null;
    }
    const [user] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    if (!user) throw new Error("User not found");
    return user;
  }

  async updatePaymentInfo(id: string, paymentCode: string): Promise<User> {
    const [user] = await db.update(users).set({ 
      paymentCode,
      paymentDate: new Date(),
    }).where(eq(users.id, id)).returning();
    return user;
  }

  async confirmPayment(id: string): Promise<User> {
    const activeUntil = new Date();
    activeUntil.setDate(activeUntil.getDate() + 7);
    const [existing] = await db.select().from(users).where(eq(users.id, id));
    let chatRole = existing?.chatRole || "Cadet";
    if (existing && (!existing.chatRole || existing.chatRole === "Cadet")) {
      if (existing.accountFor === "child") {
        chatRole = "Cadet";
      } else {
        const age = existing.age || 18;
        if (age >= 18) chatRole = "Senior Cadet";
        else chatRole = "Cadet";
      }
    }
    const [user] = await db.update(users).set({ 
      paymentConfirmed: true,
      status: "active",
      activeUntil,
      chatRole,
    }).where(eq(users.id, id)).returning();
    return user;
  }

  async unrejectUser(id: string): Promise<User> {
    const [user] = await db.update(users).set({ 
      status: "pending",
    }).where(eq(users.id, id)).returning();
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async expireUser(id: string): Promise<User> {
    const [user] = await db.update(users).set({
      status: "payment",
      paymentConfirmed: false,
      paymentCode: null,
      activeUntil: null,
    }).where(eq(users.id, id)).returning();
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

  async getChatMessages(limit: number = 100, channelId?: string | null): Promise<ChatMessage[]> {
    const condition = channelId ? eq(chatMessages.channelId, channelId) : isNull(chatMessages.channelId);
    const messages = await db.select().from(chatMessages).where(condition).orderBy(desc(chatMessages.createdAt)).limit(limit);
    return messages.reverse();
  }

  async createChatMessage(msg: { userId: string; username: string; role: string; message: string; imageUrl?: string | null; channelId?: string | null; replyToId?: string | null; replyToUsername?: string | null }): Promise<ChatMessage> {
    const [created] = await db.insert(chatMessages).values({
      userId: msg.userId,
      username: msg.username,
      role: msg.role,
      message: msg.message,
      imageUrl: msg.imageUrl || null,
      channelId: msg.channelId || null,
      replyToId: msg.replyToId || null,
      replyToUsername: msg.replyToUsername || null,
    }).returning();
    return created;
  }

  async deleteChatMessage(id: string): Promise<void> {
    await db.delete(chatMessages).where(eq(chatMessages.id, id));
  }

  async getTextChannels(): Promise<TextChannel[]> {
    return db.select().from(textChannels).orderBy(textChannels.createdAt);
  }

  async createTextChannel(channel: { name: string; visibility: string; allowedRoles?: string[]; allowedUserIds?: string[] }): Promise<TextChannel> {
    const [created] = await db.insert(textChannels).values({
      name: channel.name,
      visibility: channel.visibility,
      allowedRoles: channel.allowedRoles || [],
      allowedUserIds: channel.allowedUserIds || [],
    }).returning();
    return created;
  }

  async updateTextChannel(id: string, data: Partial<{ name: string; visibility: string; allowedRoles: string[]; allowedUserIds: string[] }>): Promise<TextChannel> {
    const [updated] = await db.update(textChannels).set(data).where(eq(textChannels.id, id)).returning();
    return updated;
  }

  async deleteTextChannel(id: string): Promise<void> {
    await db.delete(chatMessages).where(eq(chatMessages.channelId, id));
    await db.delete(textChannels).where(eq(textChannels.id, id));
  }

  async getChannels(): Promise<Channel[]> {
    return db.select().from(channels).orderBy(desc(channels.createdAt));
  }

  async createChannel(channel: { name: string; type: string; url: string }): Promise<Channel> {
    const [created] = await db.insert(channels).values(channel).returning();
    return created;
  }

  async updateChannel(id: string, data: Partial<{ name: string; type: string; url: string; active: boolean }>): Promise<Channel> {
    const [updated] = await db.update(channels).set(data).where(eq(channels.id, id)).returning();
    return updated;
  }

  async deleteChannel(id: string): Promise<void> {
    await db.delete(channels).where(eq(channels.id, id));
  }

  async getPrivateMessages(userId1: string, userId2: string): Promise<PrivateMessage[]> {
    const msgs = await db.select().from(privateMessages).where(
      or(
        and(eq(privateMessages.senderId, userId1), eq(privateMessages.receiverId, userId2)),
        and(eq(privateMessages.senderId, userId2), eq(privateMessages.receiverId, userId1))
      )
    ).orderBy(privateMessages.createdAt);
    return msgs;
  }

  async createPrivateMessage(msg: { senderId: string; receiverId: string; senderUsername: string; senderRole: string; message: string; imageUrl?: string | null; replyToId?: string | null; replyToUsername?: string | null }): Promise<PrivateMessage> {
    const [created] = await db.insert(privateMessages).values({
      senderId: msg.senderId,
      receiverId: msg.receiverId,
      senderUsername: msg.senderUsername,
      senderRole: msg.senderRole,
      message: msg.message,
      imageUrl: msg.imageUrl || null,
      replyToId: msg.replyToId || null,
      replyToUsername: msg.replyToUsername || null,
    }).returning();
    return created;
  }

  async markMessagesRead(receiverId: string, senderId: string): Promise<void> {
    await db.update(privateMessages).set({ read: true }).where(
      and(eq(privateMessages.receiverId, receiverId), eq(privateMessages.senderId, senderId), eq(privateMessages.read, false))
    );
  }

  async getUnreadCount(userId: string): Promise<number> {
    const unread = await db.select().from(privateMessages).where(
      and(eq(privateMessages.receiverId, userId), eq(privateMessages.read, false))
    );
    return unread.length;
  }

  async getConversationList(userId: string): Promise<{ partnerId: string; partnerUsername: string; lastMessage: string; lastAt: Date | null; unread: number }[]> {
    const allMsgs = await db.select().from(privateMessages).where(
      or(eq(privateMessages.senderId, userId), eq(privateMessages.receiverId, userId))
    ).orderBy(desc(privateMessages.createdAt));

    const convMap = new Map<string, { partnerId: string; partnerUsername: string; lastMessage: string; lastAt: Date | null; unread: number }>();

    for (const msg of allMsgs) {
      const partnerId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      const partnerUsername = msg.senderId === userId ? "Unknown" : msg.senderUsername;
      
      if (!convMap.has(partnerId)) {
        convMap.set(partnerId, {
          partnerId,
          partnerUsername,
          lastMessage: msg.message,
          lastAt: msg.createdAt,
          unread: 0,
        });
      }
      if (msg.receiverId === userId && !msg.read) {
        const conv = convMap.get(partnerId)!;
        conv.unread++;
      }
    }

    return Array.from(convMap.values());
  }

  async updateUserChatRole(id: string, chatRole: string): Promise<User> {
    const [user] = await db.update(users).set({ chatRole }).where(eq(users.id, id)).returning();
    return user;
  }

  async getChatMembers(): Promise<{ id: string; username: string; role: string; chatRole: string | null; status: string }[]> {
    const allUsers = await db.select({
      id: users.id,
      username: users.username,
      role: users.role,
      chatRole: users.chatRole,
      status: users.status,
    }).from(users).where(
      or(eq(users.role, "admin"), eq(users.status, "active"))
    );
    return allUsers;
  }
}

export const storage = new DatabaseStorage();
