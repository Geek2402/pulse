import { AppShell } from "@/components/shell/app-shell";
import { SettingsContent } from "@/components/settings/settings-content";

/** General settings (route `/settings`). */
export default function SettingsPage() {
  return (
    <AppShell>
      <SettingsContent />
    </AppShell>
  );
}
