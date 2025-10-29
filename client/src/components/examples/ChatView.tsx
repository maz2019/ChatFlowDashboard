import ChatView from "../ChatView";
import { mockConversations } from "@/lib/mockData";

export default function ChatViewExample() {
  return (
    <div className="h-[600px]">
      <ChatView conversation={mockConversations[0]} />
    </div>
  );
}
