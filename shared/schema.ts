import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  platform: text("platform").notNull(),
  platformId: text("platform_id").notNull(),
  avatar: text("avatar"),
  status: text("status").notNull().default("offline"),
  sentiment: text("sentiment"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
});

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id, { onDelete: "cascade" }),
  platform: text("platform").notNull(),
  instanceName: text("instance_name"),
  status: text("status").notNull().default("active"),
  lastMessage: text("last_message"),
  lastMessageTime: timestamp("last_message_time").defaultNow().notNull(),
  unreadCount: integer("unread_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
});

export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  sender: text("sender").notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  read: boolean("read").notNull().default(false),
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  timestamp: true,
});

export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

export type Platform = "whatsapp" | "telegram" | "instagram";
export type ConversationStatus = "active" | "closed";
export type MessageSender = "customer" | "agent";
export type Sentiment = "satisfied" | "unsatisfied" | "neutral";

export interface ConversationWithCustomer extends Conversation {
  customer: Customer;
  messages?: Message[];
}

export interface DashboardStats {
  totalConversations: number;
  activeConversations: number;
  closedConversations: number;
  avgResponseTime: string;
}

export interface SentimentStats {
  satisfiedCount: number;
  unsatisfiedCount: number;
  neutralCount: number;
  totalCustomers: number;
  satisfiedPercentage: number;
  unsatisfiedPercentage: number;
  neutralPercentage: number;
}

export interface WebhookMessage {
  platform: Platform;
  platformId: string;
  customerName: string;
  content: string;
  customerAvatar?: string;
  instanceName?: string;
  sentiment?: Sentiment;
}

export interface WebhookSendResponse {
  success: boolean;
  message: Message;
  sendTo: {
    instanceName: string;
    recipientNumber: string;
    message: string;
    platform: Platform;
    customerName: string;
  };
}
