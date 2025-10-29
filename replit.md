# لوحة تحكم إدارة المحادثات

نظام CRM عربي احترافي لإدارة المحادثات عبر منصات متعددة (واتساب، تيليجرام، إنستجرام).

## المميزات

- ✅ واجهة عربية كاملة بنظام RTL
- ✅ قاعدة بيانات PostgreSQL للمحادثات والرسائل
- ✅ API endpoints جاهزة للاستخدام
- ✅ Webhook endpoints للربط مع n8n و Evolution API
- ✅ دعم Evolution API لإرسال واستقبال رسائل واتساب
- ✅ لوحة إحصائيات تفاعلية
- ✅ نظام محادثات فوري
- ✅ دعم منصات متعددة

## البنية التقنية

### Frontend
- React + TypeScript
- TailwindCSS + Shadcn/ui
- React Query للبيانات
- Wouter للتنقل
- دعم RTL كامل بخط Cairo

### Backend
- Express.js
- PostgreSQL (Neon)
- In-memory storage (قابل للتوسع)
- Drizzle ORM

## API Endpoints

### المحادثات
```
GET /api/conversations
GET /api/conversations/:id
GET /api/conversations/:id/messages
```

### الرسائل
```
POST /api/messages
PATCH /api/messages/:id/read
```

### الإحصائيات
```
GET /api/stats
```

## الربط مع n8n و Evolution API

### 1. استقبال الرسائل من n8n / Evolution API

يمكنك إرسال الرسائل الواردة من المنصات المختلفة إلى:

```
POST /api/webhook/message
```

**Request Body:**
```json
{
  "platform": "whatsapp",
  "platformId": "966501234567",
  "customerName": "أحمد محمد",
  "content": "مرحباً، لدي استفسار",
  "customerAvatar": "https://example.com/avatar.jpg",
  "instanceName": "WhatsApp_Support"
}
```

**ملاحظة:** حقل `instanceName` اختياري ومخصص لـ Evolution API لتحديد اسم الـ instance المستخدم.

**Response:**
```json
{
  "success": true,
  "message": {
    "id": "uuid",
    "conversationId": "uuid",
    "sender": "customer",
    "content": "مرحباً، لدي استفسار",
    "timestamp": "2024-01-01T12:00:00Z",
    "read": false
  },
  "conversation": {
    "id": "uuid",
    "customer": {...},
    "platform": "whatsapp",
    "status": "active"
  }
}
```

### 2. إرسال الردود من التطبيق

عندما يرسل الموظف رد من التطبيق، يمكنك الحصول على البيانات من:

```
POST /api/webhook/send
```

**Request Body:**
```json
{
  "conversationId": "uuid",
  "content": "شكراً على تواصلك"
}
```

**Response:**
```json
{
  "success": true,
  "message": {
    "id": "uuid",
    "content": "شكراً على تواصلك"
  },
  "sendTo": {
    "platform": "whatsapp",
    "platformId": "966501234567",
    "customerName": "أحمد محمد",
    "instanceName": "WhatsApp_Support",
    "recipientNumber": "966501234567",
    "message": "شكراً على تواصلك"
  }
}
```

**ملاحظة:** الـ response يحتوي على جميع البيانات المطلوبة لـ Evolution API لإرسال الرسالة.

### مثال تدفق n8n

1. **استقبال رسالة من واتساب/تيليجرام/إنستجرام**
   - n8n يستقبل الرسالة من webhook الخاص بالمنصة
   - يرسلها إلى `/api/webhook/message`
   - التطبيق يعرضها في قائمة المحادثات

2. **إرسال رد من التطبيق**
   - الموظف يكتب رد في التطبيق
   - التطبيق يرسل الرد إلى `/api/webhook/send`
   - يمكن لـ n8n الاستماع لهذا endpoint وإرسال الرسالة للمنصة المناسبة

## قاعدة البيانات

### الجداول الرئيسية

1. **customers** - معلومات العملاء
   - id, name, platform, platformId, avatar, status, createdAt

2. **conversations** - المحادثات
   - id, customerId, platform, instanceName, status, lastMessage, lastMessageTime, unreadCount, createdAt

3. **messages** - الرسائل
   - id, conversationId, sender, content, timestamp, read

## التطوير المستقبلي

- [ ] دمج مع WhatsApp Business API
- [ ] دمج مع Telegram Bot API
- [ ] دمج مع Instagram Graph API
- [ ] نظام إشعارات فورية
- [ ] مكتبة ردود جاهزة
- [ ] نظام تذاكر متقدم
- [ ] تقارير تفصيلية
- [ ] دعم WebSocket للتحديثات الفورية

## الملاحظات

- ✅ التطبيق يستخدم PostgreSQL للتخزين الدائم للمحادثات والرسائل
- ✅ البيانات لا تضيع بعد إعادة تشغيل السيرفر
- ✅ جميع API endpoints جاهزة ومختبرة
- ✅ الواجهة الأمامية تعمل بنظام RTL كامل
- ✅ دعم WebSocket للاتصال بقاعدة بيانات Neon PostgreSQL

## دعم n8n و Evolution API

الـ webhooks الموجودة تسمح بـ:
- ✅ استقبال رسائل من n8n و Evolution API
- ✅ حفظ instanceName للربط مع Evolution API
- ✅ إنشاء عملاء تلقائياً
- ✅ إنشاء محادثات تلقائياً
- ✅ إرسال الردود إلى n8n و Evolution API
- ✅ تتبع حالة المحادثات
- ✅ احتساب الرسائل غير المقروءة بشكل دقيق
- ✅ تحديث lastMessage و lastMessageTime تلقائياً

## معلومات تقنية

### Data Consistency
- ✅ عند إنشاء محادثة جديدة، يتم البدء بـ `unreadCount: 0`
- ✅ `createMessage` مسؤول عن تحديث `lastMessage`, `lastMessageTime`, و `unreadCount`
- ✅ webhook/message يرجع البيانات المحدثة بعد حفظ الرسالة
- ✅ لا يوجد مشكلة double increment في unreadCount

### Evolution API Integration
- ✅ حقل `instanceName` يُحفظ في جدول conversations
- ✅ webhook/message يستقبل instanceName اختيارياً
- ✅ webhook/send يرجع instanceName + recipientNumber + message
- ✅ يمكن backfill instanceName للمحادثات القديمة
