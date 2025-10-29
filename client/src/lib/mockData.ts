import type { Conversation, Customer, DashboardStats, Platform } from "@shared/schema";

// todo: remove mock functionality
export const mockCustomers: Customer[] = [
  {
    id: "1",
    name: "أحمد محمود",
    platform: "whatsapp",
    status: "online",
  },
  {
    id: "2",
    name: "سارة علي",
    platform: "telegram",
    status: "online",
  },
  {
    id: "3",
    name: "محمد حسن",
    platform: "instagram",
    status: "offline",
  },
  {
    id: "4",
    name: "فاطمة أحمد",
    platform: "whatsapp",
    status: "online",
  },
  {
    id: "5",
    name: "خالد عبدالله",
    platform: "telegram",
    status: "offline",
  },
  {
    id: "6",
    name: "نورا سعيد",
    platform: "instagram",
    status: "online",
  },
];

// todo: remove mock functionality
export const mockConversations: Conversation[] = [
  {
    id: "1",
    customerId: "1",
    customer: mockCustomers[0],
    platform: "whatsapp",
    status: "active",
    lastMessage: "شكراً لكم على الرد السريع",
    lastMessageTime: new Date(Date.now() - 5 * 60000),
    unreadCount: 2,
    messages: [
      {
        id: "m1",
        conversationId: "1",
        sender: "customer",
        content: "مرحباً، أريد الاستفسار عن المنتج",
        timestamp: new Date(Date.now() - 30 * 60000),
        read: true,
      },
      {
        id: "m2",
        conversationId: "1",
        sender: "agent",
        content: "أهلاً بك! كيف يمكنني مساعدتك؟",
        timestamp: new Date(Date.now() - 28 * 60000),
        read: true,
      },
      {
        id: "m3",
        conversationId: "1",
        sender: "customer",
        content: "شكراً لكم على الرد السريع",
        timestamp: new Date(Date.now() - 5 * 60000),
        read: false,
      },
    ],
  },
  {
    id: "2",
    customerId: "2",
    customer: mockCustomers[1],
    platform: "telegram",
    status: "active",
    lastMessage: "هل يمكنك إرسال المزيد من التفاصيل؟",
    lastMessageTime: new Date(Date.now() - 15 * 60000),
    unreadCount: 1,
    messages: [
      {
        id: "m4",
        conversationId: "2",
        sender: "customer",
        content: "هل يمكنك إرسال المزيد من التفاصيل؟",
        timestamp: new Date(Date.now() - 15 * 60000),
        read: false,
      },
    ],
  },
  {
    id: "3",
    customerId: "3",
    customer: mockCustomers[2],
    platform: "instagram",
    status: "active",
    lastMessage: "تم استلام الطلب بنجاح",
    lastMessageTime: new Date(Date.now() - 45 * 60000),
    unreadCount: 0,
    messages: [
      {
        id: "m5",
        conversationId: "3",
        sender: "customer",
        content: "أريد تقديم طلب جديد",
        timestamp: new Date(Date.now() - 60 * 60000),
        read: true,
      },
      {
        id: "m6",
        conversationId: "3",
        sender: "agent",
        content: "تم استلام الطلب بنجاح",
        timestamp: new Date(Date.now() - 45 * 60000),
        read: true,
      },
    ],
  },
  {
    id: "4",
    customerId: "4",
    customer: mockCustomers[3],
    platform: "whatsapp",
    status: "active",
    lastMessage: "شكراً جزيلاً",
    lastMessageTime: new Date(Date.now() - 120 * 60000),
    unreadCount: 0,
    messages: [],
  },
  {
    id: "5",
    customerId: "5",
    customer: mockCustomers[4],
    platform: "telegram",
    status: "closed",
    lastMessage: "تم حل المشكلة",
    lastMessageTime: new Date(Date.now() - 180 * 60000),
    unreadCount: 0,
    messages: [],
  },
];

// todo: remove mock functionality
export const mockStats: DashboardStats = {
  totalConversations: 48,
  activeConversations: 12,
  closedConversations: 36,
  avgResponseTime: "2.5 دقيقة",
};
