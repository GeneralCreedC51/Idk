import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { storage } from "./storage";
import { pool } from "./db";
import { insertUserSchema, profileSchema, insertScheduleSchema, insertAssignmentSchema, insertNoticeSchema, insertChatMessageSchema, insertChannelSchema, insertPrivateMessageSchema, insertTextChannelSchema } from "@shared/schema";
import { scryptSync, randomBytes, timingSafeEqual } from "crypto";

const PgStore = connectPgSimple(session);

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  const hashBuffer = Buffer.from(hash, "hex");
  const supplied = scryptSync(password, salt, 64);
  return timingSafeEqual(hashBuffer, supplied);
}

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

async function checkAndExpireUser(userId: string): Promise<boolean> {
  const user = await storage.getUser(userId);
  if (!user) return false;
  if (user.status === "active" && user.activeUntil) {
    if (new Date() > new Date(user.activeUntil)) {
      await storage.expireUser(userId);
      return true;
    }
  }
  return false;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(
    session({
      store: new PgStore({ pool, createTableIfMissing: true }),
      secret: process.env.SESSION_SECRET || "tca-secret-key-change-in-prod",
      resave: false,
      saveUninitialized: false,
      cookie: { maxAge: 30 * 24 * 60 * 60 * 1000 },
    })
  );

  function requireAuth(req: Request, res: Response, next: Function) {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    next();
  }

  function requireAdmin(req: Request, res: Response, next: Function) {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    storage.getUser(req.session.userId).then(user => {
      if (!user || user.role !== "admin") {
        return res.status(403).json({ message: "Not authorized" });
      }
      next();
    });
  }

  function requireActive(req: Request, res: Response, next: Function) {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    storage.getUser(req.session.userId).then(async user => {
      if (!user) return res.status(401).json({ message: "User not found" });
      if (user.role === "admin") return next();
      if (user.status === "active" && user.activeUntil && new Date() > new Date(user.activeUntil)) {
        await storage.expireUser(user.id);
        return res.status(403).json({ message: "Your weekly subscription has expired. Please renew payment." });
      }
      if (user.status !== "active") {
        return res.status(403).json({ message: "Account not active" });
      }
      next();
    });
  }

  // Auth routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstError = parsed.error.errors[0];
        return res.status(400).json({ message: firstError?.message || "Invalid input" });
      }
      const existing = await storage.getUserByUsername(parsed.data.username);
      if (existing) {
        return res.status(409).json({ message: "Username already taken" });
      }
      const user = await storage.createUser({
        username: parsed.data.username,
        password: hashPassword(parsed.data.password),
      });
      req.session.userId = user.id;
      const { password, ...safeUser } = user;
      res.status(201).json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      const user = await storage.getUserByUsername(username);
      if (!user || !verifyPassword(password, user.password)) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      await checkAndExpireUser(user.id);
      req.session.userId = user.id;
      const freshUser = await storage.getUser(user.id);
      if (!freshUser) return res.status(500).json({ message: "Login failed" });
      const { password: _, ...safeUser } = freshUser;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", async (req: Request, res: Response) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    await checkAndExpireUser(req.session.userId);
    const user = await storage.getUser(req.session.userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    const { password, ...safeUser } = user;
    res.json(safeUser);
  });

  // Profile setup (student submits profile)
  app.post("/api/profile", requireAuth, async (req: Request, res: Response) => {
    try {
      const parsed = profileSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstError = parsed.error.errors[0];
        return res.status(400).json({ message: firstError?.message || "Invalid profile data" });
      }
      if (parsed.data.accountFor === "child") {
        if (!parsed.data.childName || !parsed.data.childAge || !parsed.data.parentName || !parsed.data.parentContact) {
          return res.status(400).json({ message: "Child name, age, parent name, and parent contact are required for child accounts" });
        }
      }
      const user = await storage.updateUserProfile(req.session.userId!, parsed.data);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Profile update failed" });
    }
  });

  // Admin: Get all applicants
  app.get("/api/admin/applicants", requireAdmin, async (_req: Request, res: Response) => {
    const applicants = await storage.getApplicants();
    const safe = applicants.map(({ password, ...rest }) => rest);
    res.json(safe);
  });

  // Admin: Update applicant status
  app.patch("/api/admin/applicants/:id/status", requireAdmin, async (req: Request, res: Response) => {
    try {
      const { status } = req.body;
      if (!["pending", "payment", "active", "rejected", "setup"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const user = await storage.updateUserStatus(req.params.id as string, status);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Status update failed" });
    }
  });

  // Admin: Confirm payment for a student (sets 7-day timer)
  app.post("/api/admin/applicants/:id/confirm-payment", requireAdmin, async (req: Request, res: Response) => {
    try {
      const student = await storage.getUser(req.params.id as string);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      if (!student.paymentCode) {
        return res.status(400).json({ message: "Student has not submitted a payment code yet" });
      }
      if (student.paymentConfirmed) {
        return res.status(400).json({ message: "Payment already confirmed" });
      }
      const user = await storage.confirmPayment(req.params.id as string);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Payment confirmation failed" });
    }
  });

  // Admin: Unreject a student
  app.post("/api/admin/applicants/:id/unreject", requireAdmin, async (req: Request, res: Response) => {
    try {
      const user = await storage.unrejectUser(req.params.id as string);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Failed to unreject applicant" });
    }
  });

  app.delete("/api/admin/applicants/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteUser(req.params.id as string);
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // Admin: Finance stats
  app.get("/api/admin/stats", requireAdmin, async (_req: Request, res: Response) => {
    const allStudents = await storage.getAllStudents();
    const active = allStudents.filter(s => s.status === "active");
    const pending = allStudents.filter(s => s.status === "pending");
    const paymentPending = allStudents.filter(s => s.status === "payment");
    const confirmed = allStudents.filter(s => s.paymentConfirmed);
    res.json({
      totalStudents: allStudents.length,
      activeStudents: active.length,
      pendingApplicants: pending.length,
      paymentPending: paymentPending.length,
      confirmedPayments: confirmed.length,
      weeklyRevenue: active.length * 800,
      totalRevenue: confirmed.length * 800,
    });
  });

  // Student: submit payment code
  app.post("/api/confirm-payment", requireAuth, async (req: Request, res: Response) => {
    try {
      const { paymentCode } = req.body;
      if (!paymentCode || typeof paymentCode !== "string" || paymentCode.trim().length < 4) {
        return res.status(400).json({ message: "Please enter a valid payment confirmation code (at least 4 characters)" });
      }
      const user = await storage.updatePaymentInfo(req.session.userId!, paymentCode.trim());
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Payment submission failed" });
    }
  });

  // Schedule items
  app.get("/api/schedule", requireAuth, async (_req: Request, res: Response) => {
    const items = await storage.getScheduleItems();
    res.json(items);
  });

  app.post("/api/schedule", requireAdmin, async (req: Request, res: Response) => {
    const parsed = insertScheduleSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid schedule data" });
    }
    const item = await storage.createScheduleItem(parsed.data);
    res.status(201).json(item);
  });

  app.delete("/api/schedule/:id", requireAdmin, async (req: Request, res: Response) => {
    await storage.deleteScheduleItem(req.params.id as string);
    res.json({ message: "Deleted" });
  });

  // Assignments
  app.get("/api/assignments", requireAuth, async (_req: Request, res: Response) => {
    const items = await storage.getAssignments();
    res.json(items);
  });

  app.post("/api/assignments", requireAdmin, async (req: Request, res: Response) => {
    const parsed = insertAssignmentSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid assignment data" });
    }
    const item = await storage.createAssignment(parsed.data);
    res.status(201).json(item);
  });

  app.delete("/api/assignments/:id", requireAdmin, async (req: Request, res: Response) => {
    await storage.deleteAssignment(req.params.id as string);
    res.json({ message: "Deleted" });
  });

  // Notices
  app.get("/api/notices", requireAuth, async (_req: Request, res: Response) => {
    const items = await storage.getNotices();
    res.json(items);
  });

  app.post("/api/notices", requireAdmin, async (req: Request, res: Response) => {
    const parsed = insertNoticeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid notice data" });
    }
    const item = await storage.createNotice(parsed.data);
    res.status(201).json(item);
  });

  app.delete("/api/notices/:id", requireAdmin, async (req: Request, res: Response) => {
    await storage.deleteNotice(req.params.id as string);
    res.json({ message: "Deleted" });
  });

  // Chat messages
  app.get("/api/chat", requireActive, async (req: Request, res: Response) => {
    const channelId = req.query.channelId as string | undefined;

    if (channelId) {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "User not found" });
      const allTextChannels = await storage.getTextChannels();
      const channel = allTextChannels.find(c => c.id === channelId);
      if (channel && channel.visibility === "private" && user.role !== "admin") {
        const hasRoleAccess = channel.allowedRoles?.includes(user.chatRole || "Cadet");
        const hasUserAccess = channel.allowedUserIds?.includes(user.id);
        if (!hasRoleAccess && !hasUserAccess) {
          return res.status(403).json({ message: "You don't have access to this channel" });
        }
      }
    }

    const messages = await storage.getChatMessages(200, channelId || null);
    res.json(messages);
  });

  app.post("/api/chat", requireActive, async (req: Request, res: Response) => {
    try {
      const parsed = insertChatMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Message is required (max 1000 characters)" });
      }
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "User not found" });

      if (parsed.data.channelId) {
        const allTextChannels = await storage.getTextChannels();
        const channel = allTextChannels.find(c => c.id === parsed.data.channelId);
        if (channel && channel.visibility === "private" && user.role !== "admin") {
          const hasRoleAccess = channel.allowedRoles?.includes(user.chatRole || "Cadet");
          const hasUserAccess = channel.allowedUserIds?.includes(user.id);
          if (!hasRoleAccess && !hasUserAccess) {
            return res.status(403).json({ message: "You don't have access to this channel" });
          }
        }
      }

      const msg = await storage.createChatMessage({
        userId: user.id,
        username: user.name || user.username,
        role: user.role,
        message: parsed.data.message,
        imageUrl: parsed.data.imageUrl || null,
        channelId: parsed.data.channelId || null,
        replyToId: parsed.data.replyToId || null,
        replyToUsername: parsed.data.replyToUsername || null,
      });
      res.status(201).json(msg);
    } catch (error) {
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.delete("/api/chat/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteChatMessage(req.params.id as string);
      res.json({ message: "Deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete message" });
    }
  });

  // Text Channels
  app.get("/api/text-channels", requireActive, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(401).json({ message: "User not found" });
      const allChannels = await storage.getTextChannels();
      const visible = allChannels.filter(ch => {
        if (ch.visibility === "public") return true;
        if (user.role === "admin") return true;
        const hasRoleAccess = ch.allowedRoles?.includes(user.chatRole || "Cadet");
        const hasUserAccess = ch.allowedUserIds?.includes(user.id);
        return hasRoleAccess || hasUserAccess;
      });
      res.json(visible);
    } catch (error) {
      res.status(500).json({ message: "Failed to get text channels" });
    }
  });

  app.post("/api/text-channels", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertTextChannelSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.errors[0]?.message || "Invalid channel data" });
      }
      const channel = await storage.createTextChannel(parsed.data);
      res.status(201).json(channel);
    } catch (error) {
      res.status(500).json({ message: "Failed to create text channel" });
    }
  });

  app.patch("/api/text-channels/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const channel = await storage.updateTextChannel(req.params.id as string, req.body);
      res.json(channel);
    } catch (error) {
      res.status(500).json({ message: "Failed to update text channel" });
    }
  });

  app.delete("/api/text-channels/:id", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      await storage.deleteTextChannel(req.params.id as string);
      res.json({ message: "Deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete text channel" });
    }
  });

  // Channels
  app.get("/api/channels", requireActive, async (_req: Request, res: Response) => {
    const items = await storage.getChannels();
    res.json(items);
  });

  app.post("/api/channels", requireAdmin, async (req: Request, res: Response) => {
    try {
      const parsed = insertChannelSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstError = parsed.error.errors[0];
        return res.status(400).json({ message: firstError?.message || "Invalid channel data" });
      }
      const channel = await storage.createChannel(parsed.data);
      res.status(201).json(channel);
    } catch (error) {
      res.status(500).json({ message: "Failed to create channel" });
    }
  });

  app.patch("/api/channels/:id", requireAdmin, async (req: Request, res: Response) => {
    try {
      const channel = await storage.updateChannel(req.params.id as string, req.body);
      res.json(channel);
    } catch (error) {
      res.status(500).json({ message: "Failed to update channel" });
    }
  });

  app.delete("/api/channels/:id", requireAdmin, async (req: Request, res: Response) => {
    await storage.deleteChannel(req.params.id as string);
    res.json({ message: "Deleted" });
  });

  // Private messages
  app.get("/api/private-messages/:partnerId", requireAuth, async (req: Request, res: Response) => {
    try {
      const partnerId = req.params.partnerId as string;
      const currentUser = await storage.getUser(req.session.userId!);
      if (!currentUser) return res.status(401).json({ message: "User not found" });
      const partner = await storage.getUser(partnerId);
      if (!partner) return res.status(404).json({ message: "User not found" });
      if (currentUser.role !== "admin" && partner.role !== "admin") {
        return res.status(403).json({ message: "Private messages are only between admin and students" });
      }
      const messages = await storage.getPrivateMessages(req.session.userId!, partnerId);
      await storage.markMessagesRead(req.session.userId!, partnerId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/private-messages", requireAuth, async (req: Request, res: Response) => {
    try {
      const parsed = insertPrivateMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid message data" });
      }
      const sender = await storage.getUser(req.session.userId!);
      if (!sender) return res.status(401).json({ message: "User not found" });
      const receiver = await storage.getUser(parsed.data.receiverId);
      if (!receiver) return res.status(404).json({ message: "Recipient not found" });
      if (sender.role !== "admin" && receiver.role !== "admin") {
        return res.status(403).json({ message: "Private messages are only between admin and students" });
      }
      const msg = await storage.createPrivateMessage({
        senderId: sender.id,
        receiverId: parsed.data.receiverId,
        senderUsername: sender.name || sender.username,
        senderRole: sender.role,
        message: parsed.data.message,
        imageUrl: parsed.data.imageUrl || null,
        replyToId: parsed.data.replyToId || null,
        replyToUsername: parsed.data.replyToUsername || null,
      });
      res.status(201).json(msg);
    } catch (error) {
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  app.get("/api/private-messages-unread", requireAuth, async (req: Request, res: Response) => {
    try {
      const count = await storage.getUnreadCount(req.session.userId!);
      res.json({ unread: count });
    } catch (error) {
      res.status(500).json({ message: "Failed to get unread count" });
    }
  });

  app.get("/api/conversations", requireAuth, async (req: Request, res: Response) => {
    try {
      const convos = await storage.getConversationList(req.session.userId!);
      res.json(convos);
    } catch (error) {
      res.status(500).json({ message: "Failed to get conversations" });
    }
  });

  app.get("/api/chat-members", requireAuth, async (req: Request, res: Response) => {
    try {
      const members = await storage.getChatMembers();
      res.json(members);
    } catch (error) {
      res.status(500).json({ message: "Failed to get members" });
    }
  });

  app.patch("/api/admin/users/:id/chat-role", requireAuth, requireAdmin, async (req: Request, res: Response) => {
    try {
      const { chatRole } = req.body;
      if (!chatRole || typeof chatRole !== "string") {
        return res.status(400).json({ message: "chatRole is required" });
      }
      const validRoles = ["Cadet", "Senior Cadet", "Instructor", "Mentor", "Moderator", "VIP"];
      if (!validRoles.includes(chatRole)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      const user = await storage.updateUserChatRole(req.params.id as string, chatRole);
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to update role" });
    }
  });

  return httpServer;
}
