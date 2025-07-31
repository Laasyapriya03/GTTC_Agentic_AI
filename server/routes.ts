import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import session from "express-session";
import connectPg from "connect-pg-simple";
import multer from "multer";
import { chatService } from "./services/chatService";
import {
  loginSchema,
  sendMessageSchema,
  insertFeedbackSchema,
  type User,
} from "@shared/schema";
import { ZodError } from "zod";
import fs from "fs/promises";
import path from "path";
// import pdfParse from "pdf-parse";

// Session configuration
function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  return session({
    secret: process.env.SESSION_SECRET || "gttc-dev-secret-key",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionTtl,
    },
  });
}

// Authentication middleware
function isAuthenticated(req: Request, res: Response, next: any) {
  if (req.session && (req.session as any).userId) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
}

// Multer configuration for file uploads
const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, TXT, DOC, and DOCX files are allowed"));
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(getSession());

  // Auth routes
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      // Basic validation
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      if (!email.endsWith("@gttc.gov.in")) {
        return res.status(400).json({ message: "Only GTTC organization emails are allowed" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isAdmin: user.isAdmin,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const { email, password, firstName, lastName } = req.body;

      console.log("Registration attempt:", { email, firstName, lastName });

      // Validate GTTC email domain
      if (!email || !email.endsWith("@gttc.gov.in")) {
        return res.status(400).json({ message: "Only GTTC organization emails are allowed" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await storage.createUser({
        email,
        password: hashedPassword,
        firstName,
        lastName,
      });

      req.session.userId = user.id;
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isAdmin: user.isAdmin,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/user", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        isAdmin: user.isAdmin,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ message: "Internal server error" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Chat routes
  app.get("/api/chats", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const chats = await storage.getUserChats(userId);
      res.json(chats);
    } catch (error) {
      console.error("Get chats error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/chats/:chatId/messages", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { chatId } = req.params;
      const userId = req.session.userId!;

      // Verify chat belongs to user
      const chat = await storage.getChat(chatId, userId);
      if (!chat) {
        return res.status(404).json({ message: "Chat not found" });
      }

      const messages = await storage.getChatMessages(chatId);
      res.json(messages);
    } catch (error) {
      console.error("Get messages error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/chats/message", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const { chatId, content } = sendMessageSchema.parse(req.body);

      // Validate educational content
      if (!chatService.isGTTCRelated(content)) {
        return res.status(400).json({
          message: "I can help with educational topics, academic questions, course content, study guidance, and GTTC-specific matters. Please ask an education-related question."
        });
      }

      let currentChatId = chatId;

      // Create new chat if none provided
      if (!currentChatId) {
        const title = chatService.generateChatTitle(content);
        const newChat = await storage.createChat({
          userId,
          title,
        });
        currentChatId = newChat.id;
      } else {
        // Verify chat belongs to user
        const chat = await storage.getChat(currentChatId, userId);
        if (!chat) {
          return res.status(404).json({ message: "Chat not found" });
        }
      }

      // Save user message
      const userMessage = await storage.createMessage({
        chatId: currentChatId,
        content,
        role: "user",
      });

      // Generate AI response
      const response = await chatService.generateResponse(content, currentChatId);

      // Save AI response
      const assistantMessage = await storage.createMessage({
        chatId: currentChatId,
        content: response,
        role: "assistant",
      });

      res.json({
        chatId: currentChatId,
        userMessage,
        assistantMessage,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Send message error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/chats/:chatId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { chatId } = req.params;
      const userId = req.session.userId!;

      await storage.deleteChat(chatId, userId);
      res.json({ message: "Chat deleted successfully" });
    } catch (error) {
      console.error("Delete chat error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Document upload routes
  app.post("/api/documents/upload", isAuthenticated, upload.array("documents", 10), async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const uploadedDocuments = [];

      for (const file of files) {
        try {
          console.log(`Processing file: ${file.originalname}, mimetype: ${file.mimetype}`);
          
          let content = "";
          
          if (file.mimetype === "application/pdf") {
            // For PDF files, store metadata and indicate content is available
            // Note: In production, you would use a proper PDF parser
            content = `PDF Document: ${file.originalname}\nFile size: ${file.size} bytes\nNote: This PDF has been uploaded and can be referenced in conversations.\nTo extract text content, please ask specific questions about the document.`;
          } else {
            // Read text files
            content = await fs.readFile(file.path, "utf-8");
          }

          console.log(`Content preview: ${content.substring(0, 100)}...`);

          // For now, accept all uploaded documents as GTTC-related
          // The GTTC validation is too strict for file uploads
          // Later you can implement proper PDF text extraction and validation

          // Save document to database
          const document = await storage.createDocument({
            userId,
            filename: file.filename,
            originalName: file.originalname,
            content,
          });

          console.log(`Document saved: ${document.id}`);
          uploadedDocuments.push(document);

          // Clean up temporary file
          await fs.unlink(file.path);
        } catch (fileError) {
          console.error(`Error processing file ${file.originalname}:`, fileError);
          // Clean up file on error
          await fs.unlink(file.path).catch(() => {});
        }
      }

      res.json({
        message: `${uploadedDocuments.length} documents uploaded successfully`,
        documents: uploadedDocuments,
      });
    } catch (error) {
      console.error("Upload documents error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/documents", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const documents = await storage.getUserDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Get documents error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Feedback routes
  app.post("/api/feedback", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const feedbackData = insertFeedbackSchema.parse({
        ...req.body,
        userId,
      });

      // Check if feedback already exists for this message
      const existingFeedback = await storage.getMessageFeedback(feedbackData.messageId);
      if (existingFeedback) {
        return res.status(400).json({ message: "Feedback already provided for this message" });
      }

      const feedback = await storage.createFeedback(feedbackData);
      res.json(feedback);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      console.error("Create feedback error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
