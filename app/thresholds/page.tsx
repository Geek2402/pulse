import { AppShell } from "@/components/shell/app-shell";
import { ThresholdsContent } from "@/components/thresholds/thresholds-content";

/** Threshold configuration per sensor (route `/thresholds`). */
export default function ThresholdsPage() {
  return (
    <AppShell>
      <ThresholdsContent />
    </AppShell>
  );
}
