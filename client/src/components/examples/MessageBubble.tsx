import MessageBubble from "../MessageBubble";

export default function MessageBubbleExample() {
  return (
    <div className="p-4 space-y-4 max-w-2xl">
      <MessageBubble
        message={{
          id: "1",
          conversationId: "1",
          sender: "customer",
          content: "مرحباً، أريد الاستفسار عن المنتج",
          timestamp: new Date(),
          read: true,
        }}
      />
      <MessageBubble
        message={{
          id: "2",
          conversationId: "1",
          sender: "agent",
          content: "أهلاً بك! كيف يمكنني مساعدتك؟",
          timestamp: new Date(),
          read: true,
        }}
      />
    </div>
  );
}
