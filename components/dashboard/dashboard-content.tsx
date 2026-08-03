"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { relativeTime } from "@/lib/format";
import { cloneSeed, HISTORY_LENGTH, seedHistory, stepFleet } from "@/lib/sensors";
import { activeAlertCount, statusOf } from "@/lib/status";
import type { Sensor, SensorType } from "@/lib/types";
import { useLiveStream } from "@/lib/use-live-stream";
import { AppContent } from "@/components/shell/app-shell";
import { AppHeader } from "@/components/shell/app-header";
import { SensorCard } from "@/components/sensor/sensor-card";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { WsIndicator, type WsState } from "@/components/ui/ws-indicator";

/** Quick status filter values. */
type QuickFilter = "all" | "alerts" | "active" | "inactive";
/** Type filter value: any sensor type or "all". */
type TypeFilter = SensorType | "all";

/** The live simulation world: the fleet plus per-sensor history and last-reading time. */
interface World {
  /** Monotonic tick counter (drives the WS indicator and the cycling sensor). */
  frame: number;
  sensors: Sensor[];
  histories: Record<string, number[]>;
  lastMs: Record<string, number>;
}

/** Epoch-ms age applied to offline sensors' last reading (~4 min ago). */
const OFFLINE_AGE_MS = 243_000;

/**
 * Builds the initial simulation world. On the client it seeds full sparkline
 * histories and staggered last-reading timestamps; on the server it leaves them
 * empty so the prerendered HTML (canvas sparklines + "just now" labels) matches
 * the first client render and avoids a hydration mismatch.
 * @returns The seeded (client) or empty (server) world.
 */
function initWorld(): World {
  const sensors = cloneSeed();
  const histories: Record<string, number[]> = {};
  const lastMs: Record<string, number> = {};
  if (typeof window !== "undefined") {
    const now = Date.now();
    for (const s of sensors) {
      histories[s.id] = seedHistory(s);
      lastMs[s.id] = s.offline
        ? now - OFFLINE_AGE_MS
        : now - Math.floor(Math.random() * 4000);
    }
  }
  return { frame: 0, sensors, histories, lastMs };
}

/**
 * Returns `true` only after client hydration. Uses `useSyncExternalStore` (not
 * an effect) so relative timestamps stay SSR-safe without a setState-in-effect.
 * @returns Whether the component has hydrated on the client.
 */
function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * Dashboard — the fleet at a glance: a responsive grid of live sensor cards with
 * quick/type filters and a WebSocket indicator. Values stream on a ~1s tick that
 * auto-idles (Design/DESIGN_SYSTEM.md §2). Simulation state is immutable so each
 * card re-renders as its value fluctuates.
 */
export function DashboardContent() {
  const { lang } = useLanguage();
  const t = getDict(lang);
  const hydrated = useHydrated();

  const [world, setWorld] = useState<World>(initWorld);
  const [quick, setQuick] = useState<QuickFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");

  /** Advances the simulation one tick, producing a fresh immutable world. */
  const tick = useCallback(() => {
    const now = Date.now();
    setWorld((w) => {
      const frame = w.frame + 1;
      const sensors = stepFleet(w.sensors, frame);
      const histories: Record<string, number[]> = { ...w.histories };
      const lastMs: Record<string, number> = { ...w.lastMs };
      for (const s of sensors) {
        if (s.offline) continue;
        const prev = w.histories[s.id] ?? [];
        histories[s.id] =
          prev.length >= HISTORY_LENGTH
            ? [...prev.slice(1), s.value]
            : [...prev, s.value];
        if (Math.random() < 0.4) lastMs[s.id] = now;
      }
      return { frame, sensors, histories, lastMs };
    });
  }, []);

  useLiveStream(tick);

  const { sensors, histories, lastMs, frame } = world;
  const activeCount = activeAlertCount(sensors);

  // WebSocket indicator cycles connected → reconnecting, blinking each tick.
  const reconnecting = frame % 22 >= 19;
  const wsState: WsState = reconnecting ? "reconnecting" : "connected";
  const wsLabel = reconnecting ? t.dashboard.wsReconnecting : t.dashboard.wsConnected;

  const visible = sensors.filter((s) => {
    const status = statusOf(s);
    if (quick === "alerts" && status !== "warning" && status !== "critical") {
      return false;
    }
    if (quick === "active" && s.offline) return false;
    if (quick === "inactive" && !s.offline) return false;
    if (type !== "all" && s.type !== type) return false;
    return true;
  });

  return (
    <>
      <AppHeader
        kicker={t.dashboard.kicker}
        title={t.dashboard.title}
        meta={
          <>
            <span>
              <span className="font-mono text-[15px] font-semibold">
                {sensors.length}
              </span>{" "}
              <span className="text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
                {t.dashboard.sensors}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-[7px] rounded-full bg-warning" />
              <span className="font-mono text-[15px] font-semibold">
                {activeCount}
              </span>{" "}
              <span className="text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
                {t.dashboard.activeAlerts}
              </span>
            </span>
          </>
        }
        actions={
          <>
            <Segmented
              value={quick}
              onChange={setQuick}
              options={[
                { value: "all", label: t.dashboard.filterAll },
                { value: "alerts", label: t.dashboard.filterAlerts },
                { value: "active", label: t.dashboard.filterActive },
                { value: "inactive", label: t.dashboard.filterInactive },
              ]}
            />
            <Select
              value={type}
              onChange={setType}
              ariaLabel={t.dashboard.allTypes}
              options={[
                { value: "all", label: t.dashboard.allTypes },
                { value: "temperature", label: t.sensorTypes.temperature },
                { value: "pressure", label: t.sensorTypes.pressure },
                { value: "vibration", label: t.sensorTypes.vibration },
                { value: "humidity", label: t.sensorTypes.humidity },
                { value: "flow", label: t.sensorTypes.flow },
                { value: "current", label: t.sensorTypes.current },
              ]}
            />
            <WsIndicator state={wsState} label={wsLabel} dimmed={frame % 2 === 1} />
          </>
        }
      />
      <AppContent>
        <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-3 xl:grid-cols-4">
          {visible.map((s) => (
            <SensorCard
              key={s.id}
              sensor={s}
              history={histories[s.id] ?? []}
              tsLabel={
                hydrated && lastMs[s.id] != null
                  ? relativeTime(lastMs[s.id], lang)
                  : t.common.justNow
              }
            />
          ))}
        </div>
      </AppContent>
    </>
  );
}