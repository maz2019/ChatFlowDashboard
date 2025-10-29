import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, MoreVertical, Phone, Video } from "lucide-react";
import PlatformIcon from "./PlatformIcon";
import MessageBubble from "./MessageBubble";
import type { Conversation, Message } from "@shared/schema";

interface ChatViewProps {
  conversation: Conversation;
}

export default function ChatView({ conversation }: ChatViewProps) {
  const [messageText, setMessageText] = useState("");
  const [messages, setMessages] = useState<Message[]>(conversation.messages);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSend = () => {
    if (!messageText.trim()) return;

    const newMessage: Message = {
      id: `m${Date.now()}`,
      conversationId: conversation.id,
      sender: "agent",
      content: messageText,
      timestamp: new Date(),
      read: true,
    };

    setMessages([...messages, newMessage]);
    setMessageText("");
    console.log("Message sent:", messageText);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="w-10 h-10">
              <AvatarFallback className="text-sm font-semibold">
                {getInitials(conversation.customer.name)}
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-0.5 -left-0.5 bg-card rounded-full p-0.5">
              <PlatformIcon platform={conversation.platform} className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <h2 className="font-semibold text-base" data-testid="chat-customer-name">
              {conversation.customer.name}
            </h2>
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  conversation.customer.status === "online"
                    ? "bg-status-online"
                    : "bg-status-offline"
                }`}
              />
              <span className="text-xs text-muted-foreground">
                {conversation.customer.status === "online" ? "متصل الآن" : "غير متصل"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" data-testid="button-phone">
            <Phone className="w-5 h-5" />
          </Button>
          <Button size="icon" variant="ghost" data-testid="button-video">
            <Video className="w-5 h-5" />
          </Button>
          <Button size="icon" variant="ghost" data-testid="button-more">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4" data-testid="messages-container">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground">لا توجد رسائل بعد</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
        )}
      </div>

      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="اكتب رسالتك هنا..."
            className="resize-none min-h-[44px] max-h-32"
            rows={1}
            data-testid="input-message"
          />
          <Button
            onClick={handleSend}
            disabled={!messageText.trim()}
            data-testid="button-send"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
