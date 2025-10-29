import { Button } from "@/components/ui/button";
import PlatformIcon from "./PlatformIcon";
import type { Platform } from "@shared/schema";

interface PlatformTabsProps {
  selected: "all" | Platform;
  onSelect: (platform: "all" | Platform) => void;
}

export default function PlatformTabs({ selected, onSelect }: PlatformTabsProps) {
  const tabs: Array<{ id: "all" | Platform; label: string }> = [
    { id: "all", label: "الكل" },
    { id: "whatsapp", label: "واتساب" },
    { id: "telegram", label: "تيليجرام" },
    { id: "instagram", label: "إنستجرام" },
  ];

  return (
    <div className="flex gap-2 border-b border-border">
      {tabs.map((tab) => (
        <Button
          key={tab.id}
          variant="ghost"
          onClick={() => onSelect(tab.id)}
          data-testid={`tab-${tab.id}`}
          className={`rounded-none border-b-2 px-6 ${
            selected === tab.id
              ? "border-primary text-primary"
              : "border-transparent"
          }`}
        >
          {tab.id !== "all" && (
            <PlatformIcon
              platform={tab.id as Platform}
              className="w-4 h-4 ms-2"
            />
          )}
          <span>{tab.label}</span>
        </Button>
      ))}
    </div>
  );
}
