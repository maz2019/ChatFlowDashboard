import StatCard from "../StatCard";
import { MessageSquare } from "lucide-react";

export default function StatCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <StatCard
        title="إجمالي المحادثات"
        value={48}
        icon={MessageSquare}
        iconColor="bg-chart-1"
      />
    </div>
  );
}
