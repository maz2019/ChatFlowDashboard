import {
  type User,
  type InsertUser,
  type Customer,
  type InsertCustomer,
  type Conversation,
  type InsertConversation,
  type Message,
  type InsertMessage,
  type ConversationWithCustomer,
  type DashboardStats,
  type SentimentStats,
  type Platform,
  users,
  customers,
  conversations,
  messages,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import { eq, and, desc } from "drizzle-orm";
import ws from "ws";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Customer methods
  getCustomer(id: string): Promise<Customer | undefined>;
  getCustomerByPlatformId(platform: Platform, platformId: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer | undefined>;
  getAllCustomers(): Promise<Customer[]>;

  // Conversation methods
  getConversation(id: string): Promise<ConversationWithCustomer | undefined>;
  getConversationByCustomerId(customerId: string): Promise<ConversationWithCustomer | undefined>;
  getConversations(platform?: Platform, status?: string): Promise<ConversationWithCustomer[]>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: string, conversation: Partial<InsertConversation>): Promise<Conversation | undefined>;

  // Message methods
  getMessage(id: string): Promise<Message | undefined>;
  getMessagesByConversationId(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: string): Promise<Message | undefined>;

  // Stats methods
  getDashboardStats(): Promise<DashboardStats>;
  getSentimentStats(period?: string): Promise<SentimentStats>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private customers: Map<string, Customer>;
  private conversations: Map<string, Conversation>;
  private messages: Map<string, Message>;

  constructor() {
    this.users = new Map();
    this.customers = new Map();
    this.conversations = new Map();
    this.messages = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Customer methods
  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async getCustomerByPlatformId(platform: Platform, platformId: string): Promise<Customer | undefined> {
    return Array.from(this.customers.values()).find(
      (customer) => customer.platform === platform && customer.platformId === platformId
    );
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = {
      id,
      name: insertCustomer.name,
      platform: insertCustomer.platform,
      platformId: insertCustomer.platformId,
      avatar: insertCustomer.avatar ?? null,
      status: insertCustomer.status ?? "offline",
      sentiment: insertCustomer.sentiment ?? null,
      createdAt: new Date(),
    };
    this.customers.set(id, customer);
    return customer;
  }

  async updateCustomer(id: string, update: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const customer = this.customers.get(id);
    if (!customer) return undefined;

    const updated = { ...customer, ...update };
    this.customers.set(id, updated);
    return updated;
  }

  async getAllCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values());
  }

  // Conversation methods
  async getConversation(id: string): Promise<ConversationWithCustomer | undefined> {
    const conversation = this.conversations.get(id);
    if (!conversation) return undefined;

    const customer = await this.getCustomer(conversation.customerId);
    if (!customer) return undefined;

    const messages = await this.getMessagesByConversationId(id);

    return {
      ...conversation,
      customer,
      messages,
    };
  }

  async getConversationByCustomerId(customerId: string): Promise<ConversationWithCustomer | undefined> {
    const conversation = Array.from(this.conversations.values()).find(
      (conv) => conv.customerId === customerId
    );
    if (!conversation) return undefined;

    const customer = await this.getCustomer(conversation.customerId);
    if (!customer) return undefined;

    const messages = await this.getMessagesByConversationId(conversation.id);

    return {
      ...conversation,
      customer,
      messages,
    };
  }

  async getConversations(platform?: Platform, status?: string): Promise<ConversationWithCustomer[]> {
    let conversations = Array.from(this.conversations.values());

    if (platform) {
      conversations = conversations.filter((conv) => conv.platform === platform);
    }

    if (status) {
      conversations = conversations.filter((conv) => conv.status === status);
    }

    // Sort by last message time (newest first)
    conversations.sort((a, b) => {
      return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
    });

    const conversationsWithCustomers: ConversationWithCustomer[] = [];
    
    for (const conv of conversations) {
      const customer = await this.getCustomer(conv.customerId);
      if (!customer) continue;

      const messages = await this.getMessagesByConversationId(conv.id);

      conversationsWithCustomers.push({
        ...conv,
        customer,
        messages,
      });
    }

    return conversationsWithCustomers;
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = randomUUID();
    const conversation: Conversation = {
      id,
      customerId: insertConversation.customerId,
      platform: insertConversation.platform,
      instanceName: insertConversation.instanceName ?? null,
      status: insertConversation.status ?? "active",
      lastMessage: insertConversation.lastMessage ?? null,
      lastMessageTime: insertConversation.lastMessageTime ?? new Date(),
      unreadCount: insertConversation.unreadCount ?? 0,
      createdAt: new Date(),
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async updateConversation(id: string, update: Partial<InsertConversation>): Promise<Conversation | undefined> {
    const conversation = this.conversations.get(id);
    if (!conversation) return undefined;

    const updated = { ...conversation, ...update };
    this.conversations.set(id, updated);
    return updated;
  }

  // Message methods
  async getMessage(id: string): Promise<Message | undefined> {
    return this.messages.get(id);
  }

  async getMessagesByConversationId(conversationId: string): Promise<Message[]> {
    const messages = Array.from(this.messages.values()).filter(
      (msg) => msg.conversationId === conversationId
    );

    // Sort by timestamp (oldest first)
    messages.sort((a, b) => {
      return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    });

    return messages;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      id,
      conversationId: insertMessage.conversationId,
      sender: insertMessage.sender,
      content: insertMessage.content,
      read: insertMessage.read ?? false,
      timestamp: new Date(),
    };
    this.messages.set(id, message);

    // Update conversation's last message and time
    const conversation = this.conversations.get(insertMessage.conversationId);
    if (conversation) {
      const updated = {
        ...conversation,
        lastMessage: insertMessage.content,
        lastMessageTime: message.timestamp,
        unreadCount: insertMessage.sender === "customer" 
          ? conversation.unreadCount + 1 
          : conversation.unreadCount,
      };
      this.conversations.set(insertMessage.conversationId, updated);
    }

    return message;
  }

  async markMessageAsRead(id: string): Promise<Message | undefined> {
    const message = this.messages.get(id);
    if (!message) return undefined;

    const updated = { ...message, read: true };
    this.messages.set(id, updated);

    // Update conversation's unread count
    const conversation = this.conversations.get(message.conversationId);
    if (conversation && conversation.unreadCount > 0) {
      const updatedConv = {
        ...conversation,
        unreadCount: conversation.unreadCount - 1,
      };
      this.conversations.set(message.conversationId, updatedConv);
    }

    return updated;
  }

  // Stats methods
  async getDashboardStats(): Promise<DashboardStats> {
    const conversations = Array.from(this.conversations.values());
    const totalConversations = conversations.length;
    const activeConversations = conversations.filter((conv) => conv.status === "active").length;
    const closedConversations = conversations.filter((conv) => conv.status === "closed").length;

    // Calculate average response time (simplified - just return a fixed value for now)
    const avgResponseTime = "2.5 دقيقة";

    return {
      totalConversations,
      activeConversations,
      closedConversations,
      avgResponseTime,
    };
  }

  async getSentimentStats(period?: string): Promise<SentimentStats> {
    let allCustomers = Array.from(this.customers.values());
    
    // Filter by period
    if (period && period !== "all") {
      const now = new Date();
      let startDate: Date;
      
      switch (period) {
        case "today":
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(0); // All time
      }
      
      allCustomers = allCustomers.filter(c => new Date(c.createdAt) >= startDate);
    }
    
    const totalCustomers = allCustomers.length;
    
    const satisfiedCount = allCustomers.filter(c => c.sentiment === "satisfied").length;
    const unsatisfiedCount = allCustomers.filter(c => c.sentiment === "unsatisfied").length;
    const neutralCount = allCustomers.filter(c => c.sentiment === "neutral" || !c.sentiment).length;
    
    const satisfiedPercentage = totalCustomers > 0 ? (satisfiedCount / totalCustomers) * 100 : 0;
    const unsatisfiedPercentage = totalCustomers > 0 ? (unsatisfiedCount / totalCustomers) * 100 : 0;
    const neutralPercentage = totalCustomers > 0 ? (neutralCount / totalCustomers) * 100 : 0;

    return {
      satisfiedCount,
      unsatisfiedCount,
      neutralCount,
      totalCustomers,
      satisfiedPercentage,
      unsatisfiedPercentage,
      neutralPercentage,
    };
  }
}

export class DbStorage implements IStorage {
  private db;

  constructor() {
    neonConfig.webSocketConstructor = ws;
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    this.db = drizzle(pool);
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await this.db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Customer methods
  async getCustomer(id: string): Promise<Customer | undefined> {
    const result = await this.db.select().from(customers).where(eq(customers.id, id));
    return result[0];
  }

  async getCustomerByPlatformId(platform: Platform, platformId: string): Promise<Customer | undefined> {
    const result = await this.db
      .select()
      .from(customers)
      .where(and(eq(customers.platform, platform), eq(customers.platformId, platformId)));
    return result[0];
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const result = await this.db.insert(customers).values(insertCustomer).returning();
    return result[0];
  }

  async updateCustomer(id: string, update: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const result = await this.db
      .update(customers)
      .set(update)
      .where(eq(customers.id, id))
      .returning();
    return result[0];
  }

  async getAllCustomers(): Promise<Customer[]> {
    return await this.db.select().from(customers);
  }

  // Conversation methods
  async getConversation(id: string): Promise<ConversationWithCustomer | undefined> {
    const conversationResult = await this.db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id));
    
    if (!conversationResult[0]) return undefined;

    const conversation = conversationResult[0];
    const customer = await this.getCustomer(conversation.customerId);
    if (!customer) return undefined;

    const msgs = await this.getMessagesByConversationId(id);

    return {
      ...conversation,
      customer,
      messages: msgs,
    };
  }

  async getConversationByCustomerId(customerId: string): Promise<ConversationWithCustomer | undefined> {
    const conversationResult = await this.db
      .select()
      .from(conversations)
      .where(eq(conversations.customerId, customerId));
    
    if (!conversationResult[0]) return undefined;

    const conversation = conversationResult[0];
    const customer = await this.getCustomer(conversation.customerId);
    if (!customer) return undefined;

    const msgs = await this.getMessagesByConversationId(conversation.id);

    return {
      ...conversation,
      customer,
      messages: msgs,
    };
  }

  async getConversations(platform?: Platform, status?: string): Promise<ConversationWithCustomer[]> {
    let query = this.db.select().from(conversations);

    const conditions = [];
    if (platform) conditions.push(eq(conversations.platform, platform));
    if (status) conditions.push(eq(conversations.status, status));

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const conversationResults = await query.orderBy(desc(conversations.lastMessageTime));

    const conversationsWithCustomers: ConversationWithCustomer[] = [];
    
    for (const conv of conversationResults) {
      const customer = await this.getCustomer(conv.customerId);
      if (!customer) continue;

      const msgs = await this.getMessagesByConversationId(conv.id);

      conversationsWithCustomers.push({
        ...conv,
        customer,
        messages: msgs,
      });
    }

    return conversationsWithCustomers;
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const result = await this.db.insert(conversations).values(insertConversation).returning();
    return result[0];
  }

  async updateConversation(id: string, update: Partial<InsertConversation>): Promise<Conversation | undefined> {
    const result = await this.db
      .update(conversations)
      .set(update)
      .where(eq(conversations.id, id))
      .returning();
    return result[0];
  }

  // Message methods
  async getMessage(id: string): Promise<Message | undefined> {
    const result = await this.db.select().from(messages).where(eq(messages.id, id));
    return result[0];
  }

  async getMessagesByConversationId(conversationId: string): Promise<Message[]> {
    return await this.db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.timestamp);
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const result = await this.db.insert(messages).values(insertMessage).returning();
    const message = result[0];

    // Update conversation's last message and time
    const conversation = await this.db
      .select()
      .from(conversations)
      .where(eq(conversations.id, insertMessage.conversationId));

    if (conversation[0]) {
      await this.db
        .update(conversations)
        .set({
          lastMessage: insertMessage.content,
          lastMessageTime: message.timestamp,
          unreadCount: insertMessage.sender === "customer"
            ? conversation[0].unreadCount + 1
            : conversation[0].unreadCount,
        })
        .where(eq(conversations.id, insertMessage.conversationId));
    }

    return message;
  }

  async markMessageAsRead(id: string): Promise<Message | undefined> {
    const result = await this.db
      .update(messages)
      .set({ read: true })
      .where(eq(messages.id, id))
      .returning();
    
    const message = result[0];
    if (!message) return undefined;

    // Update conversation's unread count
    const conversation = await this.db
      .select()
      .from(conversations)
      .where(eq(conversations.id, message.conversationId));

    if (conversation[0] && conversation[0].unreadCount > 0) {
      await this.db
        .update(conversations)
        .set({ unreadCount: conversation[0].unreadCount - 1 })
        .where(eq(conversations.id, message.conversationId));
    }

    return message;
  }

  // Stats methods
  async getDashboardStats(): Promise<DashboardStats> {
    const allConversations = await this.db.select().from(conversations);
    const totalConversations = allConversations.length;
    const activeConversations = allConversations.filter((conv) => conv.status === "active").length;
    const closedConversations = allConversations.filter((conv) => conv.status === "closed").length;

    const avgResponseTime = "2.5 دقيقة";

    return {
      totalConversations,
      activeConversations,
      closedConversations,
      avgResponseTime,
    };
  }

  async getSentimentStats(period?: string): Promise<SentimentStats> {
    let allCustomers = await this.db.select().from(customers);
    
    // Filter by period
    if (period && period !== "all") {
      const now = new Date();
      let startDate: Date;
      
      switch (period) {
        case "today":
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          break;
        default:
          startDate = new Date(0); // All time
      }
      
      allCustomers = allCustomers.filter(c => new Date(c.createdAt) >= startDate);
    }
    
    const totalCustomers = allCustomers.length;
    
    const satisfiedCount = allCustomers.filter(c => c.sentiment === "satisfied").length;
    const unsatisfiedCount = allCustomers.filter(c => c.sentiment === "unsatisfied").length;
    const neutralCount = allCustomers.filter(c => c.sentiment === "neutral" || !c.sentiment).length;
    
    const satisfiedPercentage = totalCustomers > 0 ? (satisfiedCount / totalCustomers) * 100 : 0;
    const unsatisfiedPercentage = totalCustomers > 0 ? (unsatisfiedCount / totalCustomers) * 100 : 0;
    const neutralPercentage = totalCustomers > 0 ? (neutralCount / totalCustomers) * 100 : 0;

    return {
      satisfiedCount,
      unsatisfiedCount,
      neutralCount,
      totalCustomers,
      satisfiedPercentage,
      unsatisfiedPercentage,
      neutralPercentage,
    };
  }
}

export const storage = new DbStorage();
