import { useState } from "react";
import PlatformTabs from "../PlatformTabs";
import type { Platform } from "@shared/schema";

export default function PlatformTabsExample() {
  const [selected, setSelected] = useState<"all" | Platform>("all");

  return (
    <div className="w-full">
      <PlatformTabs selected={selected} onSelect={setSelected} />
    </div>
  );
}
