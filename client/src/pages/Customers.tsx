import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SmilePlus, Frown, Minus, User } from "lucide-react";
import type { Customer } from "@shared/schema";

export default function Customers() {
  const { data: customers, isLoading } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const getSentimentBadge = (sentiment: string | null) => {
    if (sentiment === "satisfied") {
      return (
        <Badge variant="default" className="bg-green-500 hover:bg-green-600 gap-1" data-testid="badge-satisfied">
          <SmilePlus className="w-3 h-3" />
          راضي
        </Badge>
      );
    } else if (sentiment === "unsatisfied") {
      return (
        <Badge variant="destructive" className="gap-1" data-testid="badge-unsatisfied">
          <Frown className="w-3 h-3" />
          غير راضي
        </Badge>
      );
    } else {
      return (
        <Badge variant="secondary" className="gap-1" data-testid="badge-neutral">
          <Minus className="w-3 h-3" />
          محايد
        </Badge>
      );
    }
  };

  const getPlatformBadge = (platform: string) => {
    const platformColors: Record<string, string> = {
      whatsapp: "bg-green-600 hover:bg-green-700",
      telegram: "bg-blue-600 hover:bg-blue-700",
      instagram: "bg-pink-600 hover:bg-pink-700",
    };

    return (
      <Badge className={platformColors[platform] || "bg-gray-600"} data-testid={`badge-platform-${platform}`}>
        {platform === "whatsapp" && "واتساب"}
        {platform === "telegram" && "تيليجرام"}
        {platform === "instagram" && "إنستجرام"}
      </Badge>
    );
  };

  const getInitials = (name: string) => {
    const words = name.split(" ");
    if (words.length >= 2) {
      return words[0][0] + words[1][0];
    }
    return name.slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">العملاء</h1>
          <p className="text-muted-foreground">قائمة جميع العملاء مع تقييم الرضا</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-4">
              <Skeleton className="h-24 w-full" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!customers || customers.length === 0) {
    return (
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">العملاء</h1>
          <p className="text-muted-foreground">قائمة جميع العملاء مع تقييم الرضا</p>
        </div>
        <Card className="p-8 text-center">
          <User className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">لا يوجد عملاء حتى الآن</h3>
          <p className="text-sm text-muted-foreground">
            سيظهر العملاء هنا عندما يبدأون المحادثات عبر المنصات المختلفة
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">العملاء</h1>
        <p className="text-muted-foreground">
          قائمة جميع العملاء مع تقييم الرضا الذي يتم تحليله بواسطة n8n AI
        </p>
        <div className="mt-2 text-sm text-muted-foreground">
          إجمالي العملاء: <span className="font-semibold" data-testid="text-total-customers">{customers.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customers.map((customer) => (
          <Card 
            key={customer.id} 
            className="p-4 hover-elevate"
            data-testid={`card-customer-${customer.id}`}
          >
            <div className="flex items-start gap-3">
              <Avatar className="w-12 h-12">
                <AvatarImage src={customer.avatar || undefined} alt={customer.name} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials(customer.name)}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base mb-1 truncate" data-testid={`text-customer-name-${customer.id}`}>
                  {customer.name}
                </h3>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {getPlatformBadge(customer.platform)}
                </div>
                <div className="text-xs text-muted-foreground mb-2">
                  {customer.platformId}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">تقييم الرضا:</span>
                  {getSentimentBadge(customer.sentiment)}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 bg-muted/50">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
            <SmilePlus className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold mb-2">كيف يعمل تقييم الرضا؟</h3>
            <p className="text-sm text-muted-foreground mb-2">
              يتم تحليل رضا العملاء تلقائياً من خلال n8n AI Agent الذي يراجع جميع المحادثات السابقة ويحدد مستوى رضا كل عميل.
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 mr-4">
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                يستقبل n8n الرسائل من واتساب/تيليجرام/إنستجرام
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                يحلل AI Agent جميع المحادثات ويحدد التقييم (راضي/غير راضي/محايد)
              </li>
              <li className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                يتم حفظ التقييم تلقائياً ويظهر هنا في الوقت الفعلي
              </li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
