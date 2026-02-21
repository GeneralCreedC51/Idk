import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { storage } from "./storage";
import { pool } from "./db";
import { insertUserSchema, profileSchema, insertScheduleSchema, insertAssignmentSchema, insertNoticeSchema } from "@shared/schema";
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

  // Auth routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input" });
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
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid input" });
      }
      const user = await storage.getUserByUsername(parsed.data.username);
      if (!user || !verifyPassword(parsed.data.password, user.password)) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      req.session.userId = user.id;
      const { password, ...safeUser } = user;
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
        return res.status(400).json({ message: "Invalid profile data" });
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
      if (!["pending", "payment", "active", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const user = await storage.updateUserStatus(req.params.id as string, status);
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      res.status(500).json({ message: "Status update failed" });
    }
  });

  // Admin: Finance stats
  app.get("/api/admin/stats", requireAdmin, async (_req: Request, res: Response) => {
    const allStudents = await storage.getAllStudents();
    const active = allStudents.filter(s => s.status === "active");
    const pending = allStudents.filter(s => s.status === "pending");
    const paymentPending = allStudents.filter(s => s.status === "payment");
    res.json({
      totalStudents: allStudents.length,
      activeStudents: active.length,
      pendingApplicants: pending.length,
      paymentPending: paymentPending.length,
      weeklyRevenue: active.length * 800,
    });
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

  // Student: confirm payment (moves to active)
  app.post("/api/confirm-payment", requireAuth, async (req: Request, res: Response) => {
    const user = await storage.updateUserStatus(req.session.userId!, "active");
    const { password, ...safeUser } = user;
    res.json(safeUser);
  });

  return httpServer;
}
