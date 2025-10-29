import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, MoreVertical, Phone, Video } from "lucide-react";
import PlatformIcon from "./PlatformIcon";
import MessageBubble from "./MessageBubble";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ConversationWithCustomer, Message } from "@shared/schema";

interface ChatViewProps {
  conversation: ConversationWithCustomer;
  onMessageSent?: () => void;
}

export default function ChatView({
  conversation,
  onMessageSent,
}: ChatViewProps) {
  const [messageText, setMessageText] = useState("");

  // Fetch messages for the conversation
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/conversations", conversation.id, "messages"],
    queryFn: async () => {
      const response = await fetch(
        `/api/conversations/${conversation.id}/messages`,
      );
      if (!response.ok) throw new Error("Failed to fetch messages");
      return response.json();
    },
  });
  // 🔄 تحديث تلقائي كل 5 ثواني
  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null;
    if (!intervalId) {
      intervalId = setInterval(() => {
        queryClient.invalidateQueries({
          queryKey: ["/api/conversations", conversation.id, "messages"],
        });
      }, 5000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [conversation.id]);

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/messages", {
        conversationId: conversation.id,
        sender: "agent",
        content,
        read: true,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/conversations", conversation.id, "messages"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      onMessageSent?.();
    },
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSend = () => {
    if (!messageText.trim() || sendMessageMutation.isPending) return;

    sendMessageMutation.mutate(messageText);
    setMessageText("");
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
              <PlatformIcon
                platform={
                  conversation.platform as "whatsapp" | "telegram" | "instagram"
                }
                className="w-3.5 h-3.5"
              />
            </div>
          </div>
          <div>
            <h2
              className="font-semibold text-base"
              data-testid="chat-customer-name"
            >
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
                {conversation.customer.status === "online"
                  ? "متصل الآن"
                  : "غير متصل"}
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

      <div
        className="flex-1 overflow-y-auto p-4"
        data-testid="messages-container"
      >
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
            disabled={sendMessageMutation.isPending}
          />
          <Button
            onClick={handleSend}
            disabled={!messageText.trim() || sendMessageMutation.isPending}
            data-testid="button-send"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
