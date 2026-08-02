import { notFound } from "next/navigation";
import { SEED_SENSORS } from "@/lib/sensors";
import { AppShell } from "@/components/shell/app-shell";
import { SensorDetailContent } from "@/components/sensor/sensor-detail-content";

/** Pre-renders a detail route for every seeded sensor. */
export function generateStaticParams() {
  return SEED_SENSORS.map((s) => ({ id: s.id }));
}

/** Sensor Detail — real-time + replay chart for one sensor (route `/sensors/:id`). */
export default async function SensorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sensor = SEED_SENSORS.find((s) => s.id === id);
  if (!sensor) notFound();

  return (
    <AppShell>
      <SensorDetailContent sensor={sensor} />
    </AppShell>
  );
}
