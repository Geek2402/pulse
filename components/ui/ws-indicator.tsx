import { cn } from "@/lib/utils";

/** WebSocket connection states surfaced by the indicator. */
export type WsState = "connected" | "reconnecting" | "disconnected";

/** Maps a connection state to its Nocturne status color. */
const STATE_STATUS: Record<WsState, "nominal" | "warning" | "critical"> = {
  connected: "nominal",
  reconnecting: "warning",
  disconnected: "critical",
};

/**
 * WebSocket indicator — a pulsing dot (glow from `--sc`) plus a label. The
 * blink is data-driven (`dimmed` toggled by the live tick), never a perpetual
 * CSS animation (Design/DESIGN_SYSTEM.md §2).
 */
export function WsIndicator({
  state,
  label,
  dimmed = false,
  className,
}: {
  state: WsState;
  label: string;
  dimmed?: boolean;
  className?: string;
}) {
  return (
    <div
      data-status={STATE_STATUS[state]}
      className={cn(
        "flex items-center gap-2 text-[12.5px] text-[color-mix(in_srgb,var(--color-text)_80%,transparent)]",
        className,
      )}
    >
      <span
        className="size-2 flex-none rounded-full bg-[var(--sc)] transition-opacity duration-300 [box-shadow:0_0_0_4px_color-mix(in_srgb,var(--sc)_22%,transparent)]"
        style={{ opacity: dimmed ? 0.5 : 1 }}
      />
      <span>{label}</span>
    </div>
  );
}
