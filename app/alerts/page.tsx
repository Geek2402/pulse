import { AppShell } from "@/components/shell/app-shell";
import { AlertsContent } from "@/components/alerts/alerts-content";

/** Alert center — triage active and historical alerts (route `/alerts`). */
export default function AlertsPage() {
  return (
    <AppShell>
      <AlertsContent />
    </AppShell>
  );
}
