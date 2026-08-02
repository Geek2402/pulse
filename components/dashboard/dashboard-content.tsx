"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { relativeTime } from "@/lib/format";
import { cloneSeed, HISTORY_LENGTH, nextValue, seedHistory } from "@/lib/sensors";
import { activeAlertCount, statusOf } from "@/lib/status";
import type { SensorType } from "@/lib/types";
import { useLiveStream } from "@/lib/use-live-stream";
import { AppContent } from "@/components/shell/app-shell";
import { AppHeader } from "@/components/shell/app-header";
import { SensorCard } from "@/components/sensor/sensor-card";
import { Segmented } from "@/components/ui/segmented";
import { WsIndicator, type WsState } from "@/components/ui/ws-indicator";

/** Quick status filter values. */
type QuickFilter = "all" | "alerts";
/** Type filter value: any sensor type or "all". */
type TypeFilter = SensorType | "all";

/**
 * Dashboard — the fleet at a glance: a 4-column grid of live sensor cards with
 * quick/type filters and a WebSocket indicator. Values stream on a ~1s tick
 * that auto-idles (Design/DESIGN_SYSTEM.md §2).
 */
export function DashboardContent() {
  const { lang } = useLanguage();
  const t = getDict(lang);

  // Mutable simulation state kept in refs; `frame` drives re-renders.
  const sensorsRef = useRef(cloneSeed());
  const historiesRef = useRef<Record<string, number[]>>({});
  const lastMsRef = useRef<Record<string, number>>({});
  const [frame, setFrame] = useState(0);
  const [mounted, setMounted] = useState(false);

  const [quick, setQuick] = useState<QuickFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");

  // Seed histories and last-reading timestamps once, on the client.
  useEffect(() => {
    const now = Date.now();
    for (const s of sensorsRef.current) {
      historiesRef.current[s.id] = seedHistory(s);
      lastMsRef.current[s.id] = s.offline
        ? now - 243_000
        : now - Math.floor(Math.random() * 4000);
    }
    setMounted(true);
  }, []);

  /** Advances the simulation one tick: new values, history and timestamps. */
  const tick = useCallback(() => {
    for (const s of sensorsRef.current) {
      if (s.offline) continue;
      s.value = nextValue(s);
      const prev = historiesRef.current[s.id] ?? [];
      const next =
        prev.length >= HISTORY_LENGTH
          ? [...prev.slice(1), s.value]
          : [...prev, s.value];
      historiesRef.current[s.id] = next;
      if (Math.random() < 0.4) lastMsRef.current[s.id] = Date.now();
    }
    setFrame((f) => f + 1);
  }, []);

  useLiveStream(tick);

  const sensors = sensorsRef.current;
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
              ]}
            />
            <select
              value={type}
              onChange={(e) => setType(e.target.value as TypeFilter)}
              className="input w-auto min-w-[150px]"
            >
              <option value="all">{t.dashboard.allTypes}</option>
              <option value="temperature">{t.sensorTypes.temperature}</option>
              <option value="pressure">{t.sensorTypes.pressure}</option>
              <option value="vibration">{t.sensorTypes.vibration}</option>
              <option value="humidity">{t.sensorTypes.humidity}</option>
              <option value="flow">{t.sensorTypes.flow}</option>
              <option value="current">{t.sensorTypes.current}</option>
            </select>
            <WsIndicator
              state={wsState}
              label={wsLabel}
              dimmed={frame % 2 === 1}
            />
          </>
        }
      />
      <AppContent>
        <div className="grid grid-cols-4 gap-[var(--space-4)]">
          {visible.map((s) => (
            <SensorCard
              key={s.id}
              sensor={s}
              history={historiesRef.current[s.id] ?? []}
              tsLabel={
                mounted
                  ? relativeTime(lastMsRef.current[s.id] ?? Date.now(), lang)
                  : s.offline
                    ? relativeTime(Date.now() - 243_000, lang)
                    : t.common.justNow
              }
            />
          ))}
        </div>
      </AppContent>
    </>
  );
}
