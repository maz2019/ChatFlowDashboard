import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertCustomerSchema,
  insertConversationSchema,
  insertMessageSchema,
  type WebhookMessage,
  type Platform,
} from "@shared/schema";
import { z } from "zod";

const webhookMessageSchema = z.object({
  platform: z.enum(["whatsapp", "telegram", "instagram"]),
  platformId: z.string(),
  customerName: z.string(),
  content: z.string(),
  customerAvatar: z.string().optional(),
  instanceName: z.string().optional(),
  sentiment: z.enum(["satisfied", "unsatisfied", "neutral"]).optional(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all conversations with optional filters
  app.get("/api/conversations", async (req, res) => {
    try {
      const { platform, status } = req.query;
      const conversations = await storage.getConversations(
        platform as Platform | undefined,
        status as string | undefined,
      );
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get a single conversation by ID
  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  // Get messages for a conversation
  app.get("/api/conversations/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getMessagesByConversationId(req.params.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Create a new message
  app.post("/api/messages", async (req, res) => {
    try {
      const validatedData = insertMessageSchema.parse(req.body);
      const message = await storage.createMessage(validatedData);

      // 🧠 Fetch conversation + customer data
      const conversation = await storage.getConversation(
        validatedData.conversationId,
      );
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      // ⚡ Enrich with customer + platform info
      const payload = {
        conversationId: validatedData.conversationId,
        content: validatedData.content,
        sender: validatedData.sender,
        platform: conversation.platform, // e.g. "whatsapp"
        instanceName: conversation.instanceName || "default-instance",
        recipientNumber: conversation.customer.platformId, // the WhatsApp number
        customerName: conversation.customer.name,
      };

      // 👇 Add this block
      await fetch(
        "https://automation.melazhary.xyz/webhook-test/7706311c-46e5-44c8-a8c6-81d80af87292",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating message:", error);
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  // Mark message as read
  app.patch("/api/messages/:id/read", async (req, res) => {
    try {
      const message = await storage.markMessageAsRead(req.params.id);
      if (!message) {
        return res.status(404).json({ error: "Message not found" });
      }
      res.json(message);
    } catch (error) {
      console.error("Error marking message as read:", error);
      res.status(500).json({ error: "Failed to mark message as read" });
    }
  });

  // Get all customers
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getAllCustomers();
      res.json(customers);
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // Get sentiment stats
  app.get("/api/stats/sentiment", async (req, res) => {
    try {
      const { period } = req.query;
      const stats = await storage.getSentimentStats(
        period as string | undefined,
      );
      res.json(stats);
    } catch (error) {
      console.error("Error fetching sentiment stats:", error);
      res.status(500).json({ error: "Failed to fetch sentiment stats" });
    }
  });

  // Webhook endpoint for receiving messages from n8n
  app.post("/api/webhook/message", async (req, res) => {
    try {
      const validatedData = webhookMessageSchema.parse(
        req.body,
      ) as WebhookMessage;

      // Check if customer exists, create if not
      let customer = await storage.getCustomerByPlatformId(
        validatedData.platform,
        validatedData.platformId,
      );

      if (!customer) {
        customer = await storage.createCustomer({
          name: validatedData.customerName,
          platform: validatedData.platform,
          platformId: validatedData.platformId,
          avatar: validatedData.customerAvatar,
          status: "online",
          sentiment: validatedData.sentiment ?? null,
        });
      } else {
        // Update customer status and sentiment if provided
        const updateData: any = { status: "online" };
        if (validatedData.sentiment) {
          updateData.sentiment = validatedData.sentiment;
        }
        await storage.updateCustomer(customer.id, updateData);
      }

      // Check if conversation exists, create if not
      let conversation = await storage.getConversationByCustomerId(customer.id);

      if (!conversation) {
        const newConv = await storage.createConversation({
          customerId: customer.id,
          platform: validatedData.platform,
          instanceName: validatedData.instanceName ?? null,
          status: "active",
          lastMessage: null,
          lastMessageTime: new Date(),
          unreadCount: 0,
        });
        conversation = await storage.getConversation(newConv.id);
      } else {
        // Update conversation with instanceName if it doesn't have one
        if (validatedData.instanceName && !conversation.instanceName) {
          await storage.updateConversation(conversation.id, {
            instanceName: validatedData.instanceName,
          });
          // Re-fetch to get the updated data
          conversation = await storage.getConversation(conversation.id);
        }
      }

      // Create the message
      if (conversation) {
        const message = await storage.createMessage({
          conversationId: conversation.id,
          sender: "customer",
          content: validatedData.content,
          read: false,
        });

        // Re-fetch conversation to get updated lastMessage, lastMessageTime, unreadCount
        const updatedConversation = await storage.getConversation(
          conversation.id,
        );

        res.status(201).json({
          success: true,
          message,
          conversation: updatedConversation,
        });
      } else {
        res.status(500).json({ error: "Failed to create conversation" });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error processing webhook:", error);
      res.status(500).json({ error: "Failed to process webhook" });
    }
  });

  // Webhook endpoint for sending messages to platforms (to be integrated with n8n)
  app.post("/api/webhook/send", async (req, res) => {
    try {
      const { conversationId, content } = req.body;

      if (!conversationId || !content) {
        return res
          .status(400)
          .json({ error: "conversationId and content are required" });
      }

      const conversation = await storage.getConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      // Create the outgoing message
      const message = await storage.createMessage({
        conversationId,
        sender: "agent",
        content,
        read: true,
      });

      // Return data that n8n/Evolution API can use to send the message
      res.status(200).json({
        success: true,
        message,
        sendTo: {
          instanceName: conversation.instanceName || "default-instance",
          recipientNumber: conversation.customer.platformId,
          message: content,
          platform: conversation.platform,
          customerName: conversation.customer.name,
        },
      });
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
