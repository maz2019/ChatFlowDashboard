import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import PlatformIcon from "./PlatformIcon";
import type { ConversationWithCustomer } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

interface ConversationItemProps {
  conversation: ConversationWithCustomer;
  isActive?: boolean;
  onClick: () => void;
}

export default function ConversationItem({
  conversation,
  isActive = false,
  onClick,
}: ConversationItemProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const timeAgo = formatDistanceToNow(new Date(conversation.lastMessageTime), {
    addSuffix: true,
    locale: ar,
  });

  return (
    <div
      onClick={onClick}
      data-testid={`conversation-item-${conversation.id}`}
      className={`p-4 border-b border-border cursor-pointer hover-elevate transition-colors ${
        isActive ? "bg-accent" : ""
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative">
          <Avatar className="w-12 h-12">
            <AvatarFallback className="text-sm font-semibold">
              {getInitials(conversation.customer.name)}
            </AvatarFallback>
          </Avatar>
          <div className="absolute -bottom-1 -left-1 bg-card rounded-full p-0.5">
            <PlatformIcon platform={conversation.platform as "whatsapp" | "telegram" | "instagram"} className="w-4 h-4" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-semibold text-base truncate">
              {conversation.customer.name}
            </h3>
            <span className="text-xs text-muted-foreground whitespace-nowrap">
              {timeAgo}
            </span>
          </div>
          <p className="text-sm text-muted-foreground truncate mb-2">
            {conversation.lastMessage || "لا توجد رسائل"}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  conversation.customer.status === "online"
                    ? "bg-status-online"
                    : "bg-status-offline"
                }`}
              />
              <span className="text-xs text-muted-foreground">
                {conversation.customer.status === "online" ? "متصل" : "غير متصل"}
              </span>
            </div>
            {conversation.unreadCount > 0 && (
              <Badge
                variant="destructive"
                className="rounded-full px-2 h-5 text-xs"
                data-testid={`unread-count-${conversation.id}`}
              >
                {conversation.unreadCount}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
