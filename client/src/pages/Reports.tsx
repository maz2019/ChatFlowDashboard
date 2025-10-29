import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SmilePlus, Frown, Minus, Users, Calendar } from "lucide-react";
import StatCard from "@/components/StatCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { SentimentStats } from "@shared/schema";

type Period = "today" | "week" | "month" | "all";

export default function Reports() {
  const [period, setPeriod] = useState<Period>("all");

  // Fetch sentiment stats with period filter
  const { data: sentimentStats, isLoading } = useQuery<SentimentStats>({
    queryKey: ["/api/stats/sentiment", period],
    queryFn: async () => {
      const response = await fetch(`/api/stats/sentiment?period=${period}`);
      if (!response.ok) throw new Error("Failed to fetch sentiment stats");
      return response.json();
    },
  });

  const getPeriodLabel = (p: Period) => {
    switch (p) {
      case "today": return "اليوم";
      case "week": return "آخر 7 أيام";
      case "month": return "آخر 30 يوم";
      case "all": return "كل الوقت";
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-2">التقارير</h1>
        <p className="text-muted-foreground mb-8">تقارير وإحصائيات تفصيلية</p>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">التقارير</h1>
        <p className="text-muted-foreground">تقارير وإحصائيات تفصيلية عن رضا العملاء</p>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">تحليل رضا العملاء</h2>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-muted-foreground" />
            <Select value={period} onValueChange={(value) => setPeriod(value as Period)}>
              <SelectTrigger className="w-[180px]" data-testid="select-period">
                <SelectValue placeholder="اختر الفترة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today" data-testid="period-today">اليوم</SelectItem>
                <SelectItem value="week" data-testid="period-week">آخر 7 أيام</SelectItem>
                <SelectItem value="month" data-testid="period-month">آخر 30 يوم</SelectItem>
                <SelectItem value="all" data-testid="period-all">كل الوقت</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="text-muted-foreground text-sm">
          عرض البيانات: {getPeriodLabel(period)}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="إجمالي العملاء"
            value={sentimentStats?.totalCustomers ?? 0}
            icon={Users}
            iconColor="bg-primary"
            data-testid="stat-total-customers"
          />
          <StatCard
            title="عملاء راضون"
            value={sentimentStats?.satisfiedCount ?? 0}
            icon={SmilePlus}
            iconColor="bg-chart-2"
            data-testid="stat-satisfied"
          />
          <StatCard
            title="عملاء غير راضين"
            value={sentimentStats?.unsatisfiedCount ?? 0}
            icon={Frown}
            iconColor="bg-destructive"
            data-testid="stat-unsatisfied"
          />
          <StatCard
            title="عملاء محايدون"
            value={sentimentStats?.neutralCount ?? 0}
            icon={Minus}
            iconColor="bg-muted-foreground"
            data-testid="stat-neutral"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card data-testid="card-satisfied-percentage">
            <CardHeader>
              <CardTitle className="text-lg">نسبة الرضا</CardTitle>
              <CardDescription>نسبة العملاء الراضين</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-chart-2">
                {sentimentStats ? sentimentStats.satisfiedPercentage.toFixed(1) : "0.0"}%
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-unsatisfied-percentage">
            <CardHeader>
              <CardTitle className="text-lg">نسبة عدم الرضا</CardTitle>
              <CardDescription>نسبة العملاء غير الراضين</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-destructive">
                {sentimentStats ? sentimentStats.unsatisfiedPercentage.toFixed(1) : "0.0"}%
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-neutral-percentage">
            <CardHeader>
              <CardTitle className="text-lg">نسبة المحايدين</CardTitle>
              <CardDescription>نسبة العملاء المحايدين</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-muted-foreground">
                {sentimentStats ? sentimentStats.neutralPercentage.toFixed(1) : "0.0"}%
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>كيف يعمل التحليل؟</CardTitle>
            <CardDescription>نظام التحليل التلقائي للمحادثات</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h4 className="font-semibold mb-1">استقبال الرسائل</h4>
                <p className="text-muted-foreground text-sm">
                  عندما يرسل العميل رسالة عبر واتساب أو تيليجرام أو إنستجرام، يتم استقبالها بواسطة Evolution API
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h4 className="font-semibold mb-1">التحليل بالذكاء الاصطناعي</h4>
                <p className="text-muted-foreground text-sm">
                  يقوم n8n AI Agent بتحليل محتوى المحادثة وتحديد مستوى رضا العميل (راضي/غير راضي/محايد)
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h4 className="font-semibold mb-1">حفظ النتائج</h4>
                <p className="text-muted-foreground text-sm">
                  يتم إرسال نتيجة التحليل مع الرسالة إلى التطبيق وحفظها في قاعدة البيانات
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <h4 className="font-semibold mb-1">عرض التقارير</h4>
                <p className="text-muted-foreground text-sm">
                  يتم عرض الإحصائيات في هذه الصفحة لمساعدتك على فهم مستوى رضا عملائك
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
