import { type User, type InsertUser, type Session, type OverlaySettings, type InsertOverlaySettings } from "@shared/schema";
import { randomUUID } from "crypto";
import bcrypt from "bcrypt";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: Omit<InsertUser, 'confirmPassword'>): Promise<User>;
  
  // Session methods
  createSession(userId: string): Promise<Session>;
  getSession(token: string): Promise<Session | undefined>;
  deleteSession(token: string): Promise<void>;
  getUserBySession(token: string): Promise<User | undefined>;
  
  // Overlay settings methods
  getOverlaySettings(userId: string): Promise<OverlaySettings | undefined>;
  updateOverlaySettings(userId: string, settings: InsertOverlaySettings): Promise<OverlaySettings>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private sessions: Map<string, Session>;
  private overlaySettings: Map<string, OverlaySettings>;

  constructor() {
    this.users = new Map();
    this.sessions = new Map();
    this.overlaySettings = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: Omit<InsertUser, 'confirmPassword'>): Promise<User> {
    const id = randomUUID();
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const user: User = { 
      id, 
      username: insertUser.username,
      password: hashedPassword,
      fullName: insertUser.fullName || null,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async createSession(userId: string): Promise<Session> {
    const id = randomUUID();
    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const session: Session = {
      id,
      userId,
      token,
      expiresAt,
      createdAt: new Date()
    };
    this.sessions.set(token, session);
    return session;
  }

  async getSession(token: string): Promise<Session | undefined> {
    const session = this.sessions.get(token);
    if (!session) return undefined;
    
    if (session.expiresAt < new Date()) {
      this.sessions.delete(token);
      return undefined;
    }
    
    return session;
  }

  async deleteSession(token: string): Promise<void> {
    this.sessions.delete(token);
  }

  async getUserBySession(token: string): Promise<User | undefined> {
    const session = await this.getSession(token);
    if (!session) return undefined;
    return this.getUser(session.userId);
  }

  async getOverlaySettings(userId: string): Promise<OverlaySettings | undefined> {
    return Array.from(this.overlaySettings.values()).find(
      (settings) => settings.userId === userId
    );
  }

  async updateOverlaySettings(userId: string, settings: InsertOverlaySettings): Promise<OverlaySettings> {
    const existing = await this.getOverlaySettings(userId);
    const id = existing?.id || randomUUID();
    
    const overlaySettings: OverlaySettings = {
      id,
      userId,
      x: settings.x || "20",
      y: settings.y || "20", 
      width: settings.width || "200",
      height: settings.height || "200",
      updatedAt: new Date()
    };
    
    this.overlaySettings.set(id, overlaySettings);
    return overlaySettings;
  }
}

export const storage = new MemStorage();
