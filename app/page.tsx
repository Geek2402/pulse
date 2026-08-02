import { AppShell } from "@/components/shell/app-shell";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

/** Overview / Dashboard — the fleet at a glance (route `/`). */
export default function OverviewPage() {
  return (
    <AppShell>
      <DashboardContent />
    </AppShell>
  );
}