import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, loginSchema, overlaySettingsSchema } from "@shared/schema";
import bcrypt from "bcrypt";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Authentication routes
  app.post("/api/auth/signup", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if username already exists
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const { confirmPassword, ...userData } = validatedData;
      const user = await storage.createUser(userData);
      const session = await storage.createSession(user.id);

      res.cookie('session_token', session.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          fullName: user.fullName 
        } 
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid signup data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const session = await storage.createSession(user.id);

      res.cookie('session_token', session.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      });

      res.json({ 
        user: { 
          id: user.id, 
          username: user.username, 
          fullName: user.fullName 
        } 
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid login data" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    const token = req.cookies.session_token;
    if (token) {
      await storage.deleteSession(token);
    }
    res.clearCookie('session_token');
    res.json({ message: "Logged out successfully" });
  });

  app.get("/api/auth/me", async (req, res) => {
    const token = req.cookies.session_token;
    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUserBySession(token);
    if (!user) {
      return res.status(401).json({ message: "Invalid session" });
    }

    res.json({ 
      user: { 
        id: user.id, 
        username: user.username, 
        fullName: user.fullName 
      } 
    });
  });

  // Overlay settings routes
  app.get("/api/overlay-settings", async (req, res) => {
    const token = req.cookies.session_token;
    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUserBySession(token);
    if (!user) {
      return res.status(401).json({ message: "Invalid session" });
    }

    const settings = await storage.getOverlaySettings(user.id);
    res.json(settings || { x: "20", y: "20", width: "200", height: "200" });
  });

  app.put("/api/overlay-settings", async (req, res) => {
    const token = req.cookies.session_token;
    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUserBySession(token);
    if (!user) {
      return res.status(401).json({ message: "Invalid session" });
    }

    try {
      const validatedSettings = overlaySettingsSchema.parse(req.body);
      const settings = await storage.updateOverlaySettings(user.id, validatedSettings);
      res.json(settings);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Invalid settings data" });
    }
  });

  // WebSocket server for remote control
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  const clients = new Map<string, { ws: WebSocket, userId: string }>();

  wss.on('connection', async (ws, req) => {
    console.log('WebSocket client connected');

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'auth') {
          const user = await storage.getUserBySession(data.token);
          if (user) {
            const clientId = Math.random().toString(36).substring(7);
            clients.set(clientId, { ws, userId: user.id });
            ws.send(JSON.stringify({ type: 'auth_success', clientId }));
          } else {
            ws.send(JSON.stringify({ type: 'auth_error', message: 'Invalid token' }));
            ws.close();
          }
        } else if (data.type === 'remote_command') {
          // Broadcast remote commands to all authenticated clients
          const command = data.command;
          const validCommands = ['play', 'pause', 'stop', 'light_on', 'light_off', 'projector_on', 'projector_off', 'mobile_light_on', 'mobile_light_off'];
          
          if (validCommands.includes(command)) {
            clients.forEach(({ ws: clientWs }) => {
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(JSON.stringify({ 
                  type: 'remote_command', 
                  command,
                  timestamp: new Date().toISOString()
                }));
              }
            });
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      // Remove client from clients map
      for (const [clientId, client] of Array.from(clients.entries())) {
        if (client.ws === ws) {
          clients.delete(clientId);
          break;
        }
      }
      console.log('WebSocket client disconnected');
    });
  });

  return httpServer;
}
