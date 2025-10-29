import type { Message } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

interface MessageBubbleProps {
  message: Message;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isCustomer = message.sender === "customer";

  return (
    <div
      className={`flex ${isCustomer ? "justify-end" : "justify-start"} mb-4`}
      data-testid={`message-${message.id}`}
    >
      <div className={`max-w-[70%] ${isCustomer ? "items-end" : "items-start"} flex flex-col`}>
        <div
          className={`rounded-lg p-3 ${
            isCustomer
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-foreground"
          }`}
        >
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
        <span className="text-xs text-muted-foreground mt-1">
          {format(message.timestamp, "hh:mm a", { locale: ar })}
        </span>
      </div>
    </div>
  );
}
