import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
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

export type Platform = "whatsapp" | "telegram" | "instagram";
export type ConversationStatus = "active" | "closed";
export type MessageSender = "customer" | "agent";

export interface Customer {
  id: string;
  name: string;
  avatar?: string;
  platform: Platform;
  status: "online" | "offline";
}

export interface Message {
  id: string;
  conversationId: string;
  sender: MessageSender;
  content: string;
  timestamp: Date;
  read: boolean;
}

export interface Conversation {
  id: string;
  customerId: string;
  customer: Customer;
  platform: Platform;
  status: ConversationStatus;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  messages: Message[];
}

export interface DashboardStats {
  totalConversations: number;
  activeConversations: number;
  closedConversations: number;
  avgResponseTime: string;
}
