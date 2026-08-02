"use client";

import { cn } from "@/lib/utils";
import { ReplayIcon } from "./icons";

/** The two chart modes (Design/DESIGN_SYSTEM.md §3). */
export type ChartMode = "live" | "replay";

/**
 * Mode toggle (Sensor Detail) — segmented Real-time / Replay. The active
 * Real-time tints nominal-green; the active Replay tints accent. This is the
 * most important control in the app, so its active state is unmistakable.
 */
export function ModeToggle({
  mode,
  onModeChange,
  liveLabel,
  replayLabel,
}: {
  mode: ChartMode;
  onModeChange: (mode: ChartMode) => void;
  liveLabel: string;
  replayLabel: string;
}) {
  return (
    <div className="inline-flex overflow-hidden rounded-md border border-divider">
      <button
        type="button"
        onClick={() => onModeChange("live")}
        className={cn(
          "inline-flex cursor-pointer items-center gap-[7px] border-0 bg-transparent px-[18px] py-[9px] font-heading text-sm font-medium transition-colors",
          mode === "live"
            ? "bg-nominal/16 text-nominal"
            : "text-[color-mix(in_srgb,var(--color-text)_65%,transparent)]",
        )}
      >
        <span className="size-[7px] rounded-full bg-current" />
        {liveLabel}
      </button>
      <button
        type="button"
        onClick={() => onModeChange("replay")}
        className={cn(
          "inline-flex cursor-pointer items-center gap-[7px] border-0 border-l border-divider bg-transparent px-[18px] py-[9px] font-heading text-sm font-medium transition-colors",
          mode === "replay"
            ? "bg-replay/20 text-replay"
            : "text-[color-mix(in_srgb,var(--color-text)_65%,transparent)]",
        )}
      >
        <ReplayIcon size={15} />
        {replayLabel}
      </button>
    </div>
  );
}
