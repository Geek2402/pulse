import { AppShell } from "@/components/shell/app-shell";
import { InventoryContent } from "@/components/inventory/inventory-content";

/** Sensor inventory — manage the fleet (route `/sensors`). */
export default function SensorsPage() {
  return (
    <AppShell>
      <InventoryContent />
    </AppShell>
  );
}
