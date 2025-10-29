import { useState } from "react";
import { MessageSquare, SquareCheck, MessageSquareX, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import StatCard from "@/components/StatCard";
import PlatformTabs from "@/components/PlatformTabs";
import ConversationItem from "@/components/ConversationItem";
import ChatView from "@/components/ChatView";
import { mockConversations, mockStats } from "@/lib/mockData";
import type { Platform, Conversation } from "@shared/schema";

export default function Dashboard() {
  const [selectedPlatform, setSelectedPlatform] = useState<"all" | Platform>("all");
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(
    mockConversations[0]
  );
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = mockConversations.filter((conv) => {
    const matchesPlatform =
      selectedPlatform === "all" || conv.platform === selectedPlatform;
    const matchesSearch =
      conv.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPlatform && matchesSearch;
  });

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">لوحة التحكم</h1>
          <p className="text-muted-foreground">
            نظرة عامة على المحادثات والإحصائيات
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="إجمالي المحادثات"
            value={mockStats.totalConversations}
            icon={MessageSquare}
            iconColor="bg-chart-1"
          />
          <StatCard
            title="المحادثات النشطة"
            value={mockStats.activeConversations}
            icon={SquareCheck}
            iconColor="bg-chart-2"
          />
          <StatCard
            title="المحادثات المغلقة"
            value={mockStats.closedConversations}
            icon={MessageSquareX}
            iconColor="bg-muted-foreground"
          />
          <StatCard
            title="متوسط وقت الاستجابة"
            value={mockStats.avgResponseTime}
            icon={Clock}
            iconColor="bg-chart-5"
          />
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-0 min-h-0 border-t border-border">
        <div className="w-full lg:w-96 flex flex-col border-l border-border">
          <PlatformTabs selected={selectedPlatform} onSelect={setSelectedPlatform} />
          
          <div className="p-4 border-b border-border">
            <Input
              type="search"
              placeholder="ابحث في المحادثات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
              data-testid="input-search"
            />
          </div>

          <div className="flex-1 overflow-y-auto" data-testid="conversations-list">
            {filteredConversations.length === 0 ? (
              <div className="flex items-center justify-center h-32">
                <p className="text-muted-foreground text-sm">لا توجد محادثات</p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conversation={conv}
                  isActive={selectedConversation?.id === conv.id}
                  onClick={() => setSelectedConversation(conv)}
                />
              ))
            )}
          </div>
        </div>

        <div className="flex-1 min-h-0">
          {selectedConversation ? (
            <ChatView conversation={selectedConversation} />
          ) : (
            <div className="flex items-center justify-center h-full bg-card">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  اختر محادثة لعرضها
                </h3>
                <p className="text-sm text-muted-foreground">
                  اختر محادثة من القائمة للبدء
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
