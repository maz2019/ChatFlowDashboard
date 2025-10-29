import ConversationItem from "../ConversationItem";
import { mockConversations } from "@/lib/mockData";

export default function ConversationItemExample() {
  return (
    <div className="max-w-md">
      <ConversationItem
        conversation={mockConversations[0]}
        isActive={false}
        onClick={() => console.log("Conversation clicked")}
      />
    </div>
  );
}
