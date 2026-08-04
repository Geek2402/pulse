"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { fmt, fmtDateTime, fmtTime, localized, toDatetimeLocal } from "@/lib/format";
import type { Sensor, SensorStatus } from "@/lib/types";
import { useLiveStream } from "@/lib/use-live-stream";
import { paths } from "@/paths";
import { AppContent } from "@/components/shell/app-shell";
import { HeaderActionsMenu } from "@/components/shell/header-actions-menu";
import { SensorTypeIcon } from "@/components/ui/icons";
import { ModeToggle, type ChartMode } from "@/components/ui/mode-toggle";
import { StatBox } from "@/components/ui/stat-box";
import { StatusBadge } from "@/components/ui/status-badge";
import { Tag } from "@/components/ui/tag";

/** A single sample in the series. */
interface Point {
  ts: number;
  v: number;
}
/** A threshold-breach event marker. */
interface AlertMarker {
  ts: number;
  peak: number;
  sev: "warning" | "critical";
}

/** Milliseconds between generated samples (3 min). */
const STEP = 180_000;

/**
 * Sensor Detail — the deep view: a DPR-aware canvas time-series chart with a
 * Real-time/Replay toggle, threshold overlays, breach coloring, hover tooltip
 * and clickable alert markers, plus range stats and an alert feed
 * (Design/DESIGN_SYSTEM.md §3).
 */
export function SensorDetailContent({ sensor }: { sensor: Sensor }) {
  const { lang } = useLanguage();
  const t = getDict(lang);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<ChartMode>("live");
  const [span, setSpan] = useState(60);
  const [loading, setLoading] = useState(true);
  const [liveBlink, setLiveBlink] = useState(false);
  const [rangeA, setRangeA] = useState("");
  const [rangeB, setRangeB] = useState("");
  const [alerts, setAlerts] = useState<AlertMarker[]>([]);
  const [stats, setStats] = useState({
    cur: "—",
    min: "—",
    max: "—",
    avg: "—",
    status: "nominal" as SensorStatus,
  });

  // Mutable chart state (avoids re-render churn on pan/zoom/hover/live).
  const C = useRef({
    pts: [] as Point[],
    simNow: 0,
    viewA: 0,
    viewB: 0,
    alerts: [] as AlertMarker[],
    hoverTs: null as number | null,
    dragging: false,
    lastX: 0,
    dpr: 1,
    w: 0,
    h: 0,
    ymin: 0,
    ymax: 0,
    mode: "live" as ChartMode,
    span: 60,
    col: {
      line: "#cfd3e5",
      warn: "#e3b35a",
      crit: "#ec6a5c",
      accent: "#9184d9",
      grid: "rgba(233,233,237,0.08)",
      text: "rgba(233,233,237,0.5)",
    },
  }).current;

  const WARN = sensor.warn;
  const CRIT = sensor.crit;

  // Keep the latest draw/stats closures reachable from imperative handlers.
  const drawRef = useRef<() => void>(() => {});
  const statsRef = useRef<() => void>(() => {});

  /** Recomputes threshold-breach runs into alert markers (most recent first). */
  const computeAlerts = useCallback(() => {
    const out: AlertMarker[] = [];
    let cur: AlertMarker | null = null;
    for (const p of C.pts) {
      if (p.v >= WARN) {
        if (!cur) cur = { ts: p.ts, peak: p.v, sev: "warning" };
        else if (p.v > cur.peak) {
          cur.peak = p.v;
          cur.ts = p.ts;
        }
      } else if (cur) {
        cur.sev = cur.peak >= CRIT ? "critical" : "warning";
        out.push(cur);
        cur = null;
      }
    }
    if (cur) {
      cur.sev = cur.peak >= CRIT ? "critical" : "warning";
      out.push(cur);
    }
    out.reverse();
    C.alerts = out;
    setAlerts(out.slice(0, 6));
  }, [C, WARN, CRIT]);

  /** Generates the seed series around the sensor's base with a few breaches. */
  const generate = useCallback(() => {
    const n = 480;
    const now = Date.now();
    const pts: Point[] = [];
    let v = sensor.base || sensor.warn * 0.9;
    const noise = Math.max(sensor.step * 3, (CRIT - WARN) * 0.12) || 1;
    for (let i = 0; i < n; i++) {
      v += (sensor.base - v) * 0.05 + (Math.random() - 0.5) * noise;
      pts.push({ ts: now - (n - 1 - i) * STEP, v });
    }
    C.pts = pts;
    const spread = CRIT - sensor.base;
    const bump = (a: number, b: number, amp: number) => {
      const mid = (a + b) / 2;
      const half = (b - a) / 2;
      for (let i = a; i <= b && i < pts.length; i++) {
        const w = Math.cos(((i - mid) / half) * 1.4);
        pts[i].v += amp * Math.max(0, w);
      }
    };
    bump(120, 150, spread + (CRIT - WARN));
    bump(250, 285, WARN - sensor.base + (CRIT - WARN) * 0.4);
    bump(360, 378, spread * 0.95);
    bump(430, 452, WARN - sensor.base + (CRIT - WARN) * 0.3);

    let lo = Infinity;
    let hi = -Infinity;
    for (const p of pts) {
      lo = Math.min(lo, p.v);
      hi = Math.max(hi, p.v);
    }
    lo = Math.min(lo, WARN);
    hi = Math.max(hi, CRIT);
    const pad = (hi - lo) * 0.08 || 1;
    C.ymin = lo - pad;
    C.ymax = hi + pad;

    C.simNow = now;
    C.viewA = now - C.span * 60_000;
    C.viewB = now;
    computeAlerts();
  }, [C, sensor, WARN, CRIT, computeAlerts]);

  /** Sizes the canvas backing store for the device pixel ratio. */
  const resize = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth || 800;
    const h = cv.clientHeight || 360;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    C.dpr = dpr;
    C.w = w;
    C.h = h;
  }, [C]);

  // Draw + stats closures are rebuilt each render so they see current `t`.
  const draw = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const { w, h } = C;
    ctx.setTransform(C.dpr, 0, 0, C.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const PL = 46;
    const PR = 14;
    const PT = 14;
    const PB = 28;
    const iw = w - PL - PR;
    const ih = h - PT - PB;
    const X = (ts: number) => PL + ((ts - C.viewA) / (C.viewB - C.viewA)) * iw;
    const Y = (v: number) => PT + (1 - (v - C.ymin) / (C.ymax - C.ymin)) * ih;

    // Grid + y labels.
    ctx.strokeStyle = C.col.grid;
    ctx.fillStyle = C.col.text;
    ctx.lineWidth = 1;
    ctx.font = "11px var(--font-mono), monospace";
    const gridStep = (C.ymax - C.ymin) / 5;
    for (let val = C.ymin; val <= C.ymax + 0.001; val += gridStep) {
      const y = Y(val);
      ctx.beginPath();
      ctx.moveTo(PL, y);
      ctx.lineTo(w - PR, y);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(fmt(val, sensor.decimals), PL - 8, y + 4);
    }

    const pts = C.pts.filter(
      (p) => p.ts >= C.viewA - STEP && p.ts <= C.viewB + STEP,
    );
    if (tipRef.current && !pts.length) tipRef.current.style.display = "none";

    if (pts.length > 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(PL, PT, iw, ih);
      ctx.clip();

      // Area fill.
      ctx.beginPath();
      ctx.moveTo(X(pts[0].ts), Y(C.ymin));
      for (const p of pts) ctx.lineTo(X(p.ts), Y(p.v));
      ctx.lineTo(X(pts[pts.length - 1].ts), Y(C.ymin));
      ctx.closePath();
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = C.col.accent;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Breach-colored line segments.
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const mx = Math.max(a.v, b.v);
        ctx.strokeStyle =
          mx >= CRIT ? C.col.crit : mx >= WARN ? C.col.warn : C.col.line;
        ctx.lineWidth = 1.6;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(X(a.ts), Y(a.v));
        ctx.lineTo(X(b.ts), Y(b.v));
        ctx.stroke();
      }
      ctx.restore();
    }

    // Threshold lines.
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = C.col.warn;
    ctx.beginPath();
    ctx.moveTo(PL, Y(WARN));
    ctx.lineTo(w - PR, Y(WARN));
    ctx.stroke();
    ctx.strokeStyle = C.col.crit;
    ctx.beginPath();
    ctx.moveTo(PL, Y(CRIT));
    ctx.lineTo(w - PR, Y(CRIT));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = "left";
    ctx.fillStyle = C.col.warn;
    ctx.fillText(`${t.detail.warningWord} ${fmt(WARN, sensor.decimals)}`, PL + 4, Y(WARN) - 5);
    ctx.fillStyle = C.col.crit;
    ctx.fillText(`${t.detail.criticalWord} ${fmt(CRIT, sensor.decimals)}`, PL + 4, Y(CRIT) - 5);

    // Alert markers along the x-axis.
    for (const al of C.alerts) {
      if (al.ts < C.viewA || al.ts > C.viewB) continue;
      const x = X(al.ts);
      ctx.fillStyle = al.sev === "critical" ? C.col.crit : C.col.warn;
      ctx.beginPath();
      ctx.moveTo(x, h - PB + 2);
      ctx.lineTo(x - 4, h - PB + 9);
      ctx.lineTo(x + 4, h - PB + 9);
      ctx.closePath();
      ctx.fill();
    }

    // X-axis time labels.
    ctx.fillStyle = C.col.text;
    ctx.textAlign = "center";
    const span2 = C.viewB - C.viewA;
    for (let i = 0; i <= 4; i++) {
      const ts = C.viewA + (span2 * i) / 4;
      const x = PL + (iw * i) / 4;
      ctx.fillText(span2 > 86_400_000 ? fmtDateTime(ts) : fmtTime(ts), x, h - 8);
    }

    // Live "now" line + dot.
    if (C.mode === "live" && C.pts.length) {
      const x = X(C.simNow);
      ctx.strokeStyle = C.col.accent;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(x, PT);
      ctx.lineTo(x, h - PB);
      ctx.stroke();
      ctx.globalAlpha = 1;
      const lv = C.pts[C.pts.length - 1];
      ctx.fillStyle = C.col.accent;
      ctx.beginPath();
      ctx.arc(x, Y(lv.v), 3, 0, 7);
      ctx.fill();
    }

    // Hover crosshair + tooltip.
    if (C.hoverTs != null && C.hoverTs >= C.viewA && C.hoverTs <= C.viewB) {
      let near: Point | null = null;
      let best = Infinity;
      for (const p of pts) {
        const d = Math.abs(p.ts - C.hoverTs);
        if (d < best) {
          best = d;
          near = p;
        }
      }
      if (near) {
        const x = X(near.ts);
        const y = Y(near.v);
        ctx.strokeStyle = C.col.text;
        ctx.globalAlpha = 0.5;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(x, PT);
        ctx.lineTo(x, h - PB);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        ctx.fillStyle =
          near.v >= CRIT ? C.col.crit : near.v >= WARN ? C.col.warn : C.col.line;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 7);
        ctx.fill();
        if (tipRef.current) {
          tipRef.current.style.display = "block";
          tipRef.current.style.left = `${x}px`;
          tipRef.current.style.top = `${y}px`;
          tipRef.current.innerHTML = `<span style="font-family:var(--font-mono);font-variant-numeric:tabular-nums;font-size:13px;font-weight:600">${fmt(near.v, sensor.decimals)} ${sensor.unit}</span> <span style="font-family:var(--font-mono);color:color-mix(in srgb,var(--color-text) 50%,transparent)">${fmtTime(near.ts)}</span>`;
        }
      }
    } else if (tipRef.current) {
      tipRef.current.style.display = "none";
    }
  };

  const updateStats = () => {
    const pts = C.pts.filter((p) => p.ts >= C.viewA && p.ts <= C.viewB);
    if (!pts.length) {
      setStats({ cur: "—", min: "—", max: "—", avg: "—", status: "nominal" });
      return;
    }
    let mn = Infinity;
    let mx = -Infinity;
    let sum = 0;
    for (const p of pts) {
      mn = Math.min(mn, p.v);
      mx = Math.max(mx, p.v);
      sum += p.v;
    }
    const cur =
      C.mode === "live" ? C.pts[C.pts.length - 1].v : pts[pts.length - 1].v;
    const d = sensor.decimals;
    const status: SensorStatus =
      cur >= CRIT ? "critical" : cur >= WARN ? "warning" : "nominal";
    setStats({
      cur: fmt(cur, d),
      min: fmt(mn, d),
      max: fmt(mx, d),
      avg: fmt(sum / pts.length, d),
      status,
    });
  };

  // Sync the latest draw/stats closures for imperative handlers. Done after
  // commit (never during render) so they always see the current `t`/state.
  useLayoutEffect(() => {
    drawRef.current = draw;
    statsRef.current = updateStats;
  });

  /** Writes the current view window into the replay range inputs. */
  const syncRangeInputs = useCallback(() => {
    setRangeA(toDatetimeLocal(C.viewA));
    setRangeB(toDatetimeLocal(C.viewB));
  }, [C]);

  /** Switches chart mode and reframes the view accordingly. */
  const changeMode = useCallback(
    (m: ChartMode) => {
      C.mode = m;
      setMode(m);
      if (m === "live") {
        C.viewA = C.simNow - C.span * 60_000;
        C.viewB = C.simNow;
      } else {
        syncRangeInputs();
      }
      drawRef.current();
      statsRef.current();
    },
    [C, syncRangeInputs],
  );

  // Init: read colors, generate series, size, first paint after a short delay.
  useEffect(() => {
    if (rootRef.current) {
      const cs = getComputedStyle(rootRef.current);
      const g = (n: string, fb: string) => cs.getPropertyValue(n).trim() || fb;
      C.col = {
        line: g("--color-neutral-300", "#cfd3e5"),
        warn: g("--st-warning", "#e3b35a"),
        crit: g("--st-critical", "#ec6a5c"),
        accent: g("--color-accent", "#9184d9"),
        grid: "rgba(233,233,237,0.08)",
        text: "rgba(233,233,237,0.5)",
      };
    }
    // Client-only seed: the series is built from Date.now()/Math.random(), so
    // it must run here (not during render) to stay hydration-safe. The initial
    // setState it triggers is intentional one-shot mount initialization.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    generate();
    resize();
    updateStats();
    const timer = setTimeout(() => {
      setLoading(false);
      drawRef.current();
      statsRef.current();
    }, 450);

    const onResize = () => {
      resize();
      drawRef.current();
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redraw when language changes (threshold labels are localized).
  useEffect(() => {
    drawRef.current();
  }, [lang]);

  // Canvas interactions: wheel-zoom + drag-pan (replay) and hover.
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;

    const onWheel = (e: WheelEvent) => {
      if (C.mode !== "replay") return;
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      const span2 = C.viewB - C.viewA;
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);

      // Horizontal scroll (trackpad deltaX) or Shift+wheel → pan the window.
      // A plain mouse keeps its delta in deltaY even with Shift held, so fall
      // back to deltaY when the horizontal intent comes from the Shift key.
      if (horizontal || e.shiftKey) {
        const delta = horizontal ? e.deltaX : e.deltaY;
        const dx = (delta / r.width) * span2;
        C.viewA += dx;
        C.viewB += dx;
        C.hoverTs = C.viewA + span2 * ((e.clientX - r.left) / r.width);
        syncRangeInputs();
        drawRef.current();
        statsRef.current();
        return;
      }

      // Vertical scroll → zoom around the cursor.
      const fx = (e.clientX - r.left) / r.width;
      const center = C.viewA + span2 * fx;
      const f = e.deltaY > 0 ? 1.15 : 0.87;
      const ns = Math.max(300_000, Math.min(24 * 3_600_000, span2 * f));
      C.viewA = center - ns * fx;
      C.viewB = center + ns * (1 - fx);
      syncRangeInputs();
      drawRef.current();
      statsRef.current();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (C.mode !== "replay") return;
      C.dragging = true;
      C.lastX = e.clientX;
      cv.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      if (C.dragging) {
        const span2 = C.viewB - C.viewA;
        const dx = ((e.clientX - C.lastX) / r.width) * span2;
        C.viewA -= dx;
        C.viewB -= dx;
        C.lastX = e.clientX;
        syncRangeInputs();
        statsRef.current();
      }
      C.hoverTs = C.viewA + (C.viewB - C.viewA) * ((e.clientX - r.left) / r.width);
      drawRef.current();
    };

    const onPointerUp = () => {
      C.dragging = false;
    };
    const onPointerLeave = () => {
      C.hoverTs = null;
      if (tipRef.current) tipRef.current.style.display = "none";
      drawRef.current();
    };

    cv.addEventListener("wheel", onWheel, { passive: false });
    cv.addEventListener("pointerdown", onPointerDown);
    cv.addEventListener("pointermove", onPointerMove);
    cv.addEventListener("pointerup", onPointerUp);
    cv.addEventListener("pointerleave", onPointerLeave);
    return () => {
      cv.removeEventListener("wheel", onWheel);
      cv.removeEventListener("pointerdown", onPointerDown);
      cv.removeEventListener("pointermove", onPointerMove);
      cv.removeEventListener("pointerup", onPointerUp);
      cv.removeEventListener("pointerleave", onPointerLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live tick: append a sample and advance the window when in live mode.
  const tick = useCallback(() => {
    setLiveBlink((b) => !b);
    if (C.mode !== "live") return;
    let v = C.pts[C.pts.length - 1].v;
    v += (sensor.base - v) * 0.05 + (Math.random() - 0.5) * Math.max(sensor.step * 3, 1);
    if (Math.random() < 0.03) v += (CRIT - sensor.base) * 0.9 + Math.random() * (CRIT - WARN);
    C.simNow += STEP;
    C.pts.push({ ts: C.simNow, v });
    if (C.pts.length > 900) C.pts.shift();
    C.viewA = C.simNow - C.span * 60_000;
    C.viewB = C.simNow;
    computeAlerts();
    drawRef.current();
    statsRef.current();
  }, [C, sensor, WARN, CRIT, computeAlerts]);

  useLiveStream(tick);

  /** Applies a live span (minutes) and reframes the window. */
  const applySpan = (minutes: number) => {
    setSpan(minutes);
    C.span = minutes;
    if (C.mode === "live") {
      C.viewA = C.simNow - minutes * 60_000;
      C.viewB = C.simNow;
    }
    drawRef.current();
    statsRef.current();
  };

  /** Applies a replay quick-range (hours ending at now). */
  const applyQuick = (hours: number) => {
    C.viewB = C.simNow;
    C.viewA = C.simNow - hours * 3_600_000;
    syncRangeInputs();
    drawRef.current();
    statsRef.current();
  };

  /** Parses the replay range inputs into the view window. */
  const applyRange = (aVal: string, bVal: string) => {
    const a = new Date(aVal).getTime();
    const b = new Date(bVal).getTime();
    if (!Number.isNaN(a) && !Number.isNaN(b)) {
      C.viewA = Math.min(a, b);
      C.viewB = Math.max(a, b);
      drawRef.current();
      statsRef.current();
    }
  };

  /** Centers Replay on an alert (±30 min) when its feed row is clicked. */
  const centerOnAlert = (al: AlertMarker) => {
    C.mode = "replay";
    setMode("replay");
    const half = 1_800_000;
    C.viewA = al.ts - half;
    C.viewB = al.ts + half;
    syncRangeInputs();
    drawRef.current();
    statsRef.current();
  };

  const spanOptions = [
    { v: 30, label: t.detail.span30 },
    { v: 60, label: t.detail.span60 },
    { v: 180, label: t.detail.span180 },
    { v: 360, label: t.detail.span360 },
  ];
  const quickOptions = [
    { h: 1, label: t.detail.quick1 },
    { h: 6, label: t.detail.quick6 },
    { h: 24, label: t.detail.quick24 },
  ];

  // Header actions (live indicator + mode toggle), reused inline on `lg`+ and
  // stacked inside the "donut" overflow menu below it.
  const headerActions = (
    <>
      {mode === "live" ? (
        <div className="flex items-center gap-[7px] text-xs text-nominal">
          <span
            className="size-2 rounded-full bg-nominal [box-shadow:0_0_0_4px_color-mix(in_srgb,var(--st-nominal)_22%,transparent)]"
            style={{ opacity: liveBlink ? 1 : 0.45 }}
          />
          {t.detail.live}
        </div>
      ) : null}
      <ModeToggle
        mode={mode}
        onModeChange={changeMode}
        liveLabel={t.detail.modeLive}
        replayLabel={t.detail.modeReplay}
      />
    </>
  );

  return (
    <div ref={rootRef} className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {/* Header */}
      <header className="rule-fade-full flex items-center gap-[var(--space-4)] px-[var(--space-6)] py-3.5">
        <div className="flex min-w-0 flex-col gap-[3px]">
          <div className="flex items-center gap-2 text-[11px] text-[color-mix(in_srgb,var(--color-text)_50%,transparent)]">
            <Link href={paths.overview} className="text-inherit no-underline hover:text-accent">
              {t.dashboard.title}
            </Link>
            <span>›</span>
            <span>{t.detail.breadcrumb}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="flex text-[var(--sc)]" data-status={stats.status}>
              <SensorTypeIcon type={sensor.type} size={20} />
            </span>
            <span className="font-heading text-lg font-medium sm:text-[22px]">
              {localized(sensor.name, lang)}
            </span>
            <Tag variant="neutral">{t.sensorTypes[sensor.type]}</Tag>
            <StatusBadge status={stats.status}>
              {t.common[stats.status === "nominal" ? "nominal" : stats.status]}
            </StatusBadge>
            <span className="hidden text-xs text-[color-mix(in_srgb,var(--color-text)_45%,transparent)] sm:inline">
              {localized(sensor.loc, lang)}
            </span>
          </div>
        </div>
        <div className="ml-auto flex items-center">
          <div className="hidden items-center gap-4 lg:flex">{headerActions}</div>
          <HeaderActionsMenu>{headerActions}</HeaderActionsMenu>
        </div>
      </header>

      <AppContent>
        <div className="flex flex-col gap-[var(--space-4)]">
          {/* Chart panel */}
          <div className="rounded-md bg-surface px-[18px] py-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center gap-x-3.5 gap-y-2">
              <div className="font-heading text-[15px] font-medium">
                {t.detail.timeSeries} · {sensor.unit}
              </div>
              {mode === "live" ? (
                <div className="ml-auto flex items-center gap-3.5">
                  <div className="inline-flex overflow-hidden rounded-md border border-divider">
                    {spanOptions.map((o, i) => (
                      <button
                        key={o.v}
                        type="button"
                        onClick={() => applySpan(o.v)}
                        aria-pressed={span === o.v}
                        className={`cursor-pointer border-0 bg-transparent px-3 py-1.5 text-[12.5px] ${
                          i > 0 ? "border-l border-divider" : ""
                        } ${
                          span === o.v
                            ? "text-accent [box-shadow:inset_0_0_0_1px_var(--color-accent)]"
                            : "text-[color-mix(in_srgb,var(--color-text)_65%,transparent)]"
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11.5px] text-[color-mix(in_srgb,var(--color-text)_45%,transparent)]">
                    {t.detail.autoScroll}
                  </span>
                </div>
              ) : (
                <div className="ml-auto flex flex-wrap items-center gap-2.5">
                  <input
                    type="datetime-local"
                    value={rangeA}
                    onChange={(e) => {
                      setRangeA(e.target.value);
                      applyRange(e.target.value, rangeB);
                    }}
                    className="input font-mono w-auto text-xs"
                  />
                  <span className="text-[color-mix(in_srgb,var(--color-text)_40%,transparent)]">→</span>
                  <input
                    type="datetime-local"
                    value={rangeB}
                    onChange={(e) => {
                      setRangeB(e.target.value);
                      applyRange(rangeA, e.target.value);
                    }}
                    className="input font-mono w-auto text-xs"
                  />
                  <div className="inline-flex overflow-hidden rounded-md border border-divider">
                    {quickOptions.map((o, i) => (
                      <button
                        key={o.h}
                        type="button"
                        onClick={() => applyQuick(o.h)}
                        className={`cursor-pointer border-0 bg-transparent px-3 py-1.5 text-[12.5px] text-[color-mix(in_srgb,var(--color-text)_65%,transparent)] ${
                          i > 0 ? "border-l border-divider" : ""
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11.5px] text-[color-mix(in_srgb,var(--color-text)_45%,transparent)]">
                    {t.detail.wheelHint}
                  </span>
                </div>
              )}
            </div>
            <div className="relative">
              <canvas
                ref={canvasRef}
                className="block h-[360px] w-full cursor-crosshair"
              />
              <div
                ref={tipRef}
                className="pointer-events-none absolute z-[3] hidden -translate-x-1/2 -translate-y-[115%] rounded-sm border border-divider bg-bg px-2.5 py-1.5 text-[11.5px] whitespace-nowrap shadow-md"
              />
              <div
                className="pointer-events-none absolute inset-0 place-items-center text-[13px] text-[color-mix(in_srgb,var(--color-text)_45%,transparent)]"
                style={{
                  display: !loading && stats.cur === "—" ? "grid" : "none",
                }}
              >
                {t.detail.noData}
              </div>
              <div
                className="absolute inset-0 grid place-items-center bg-surface text-[13px] text-[color-mix(in_srgb,var(--color-text)_45%,transparent)]"
                style={{ display: loading ? "grid" : "none" }}
              >
                {t.detail.loading}
              </div>
            </div>
          </div>

          {/* Stats row — 5 across on desktop, 3 per line on tablet, 1 on mobile. */}
          <div className="grid grid-cols-1 items-stretch gap-[var(--space-4)] md:grid-cols-3 xl:grid-cols-[repeat(4,minmax(0,1fr))_1.4fr]">
            <StatBox label={t.detail.statCurrent} value={stats.cur} unit={sensor.unit} />
            <StatBox label={t.detail.statMin} value={stats.min} />
            <StatBox label={t.detail.statMax} value={stats.max} />
            <StatBox label={t.detail.statAvg} value={stats.avg} />
            <div className="flex flex-col justify-center gap-1.5 rounded-md bg-surface px-[14px] py-3 shadow-sm">
              <div className="text-[11.5px] text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
                {t.detail.thresholdsLabel}{" "}
                <span className="font-mono text-warning">{fmt(WARN, sensor.decimals)}</span>{" "}
                {t.detail.warningWord} ·{" "}
                <span className="font-mono text-critical">{fmt(CRIT, sensor.decimals)}</span>{" "}
                {t.detail.criticalWord}
              </div>
              <Link
                href={paths.thresholds}
                className="self-start text-accent no-underline hover:underline"
              >
                {t.detail.configureThresholds}
              </Link>
            </div>
          </div>

          {/* Alert feed */}
          <div className="rounded-md bg-surface px-2.5 py-3 shadow-sm">
            <div className="flex items-center gap-2 px-1.5 pb-2">
              <div className="font-heading text-sm font-medium">
                {t.detail.alertsInRange}
              </div>
              <Tag variant="outline" className="text-[10px]">
                {alerts.length}
              </Tag>
            </div>
            <div>
              {alerts.map((al, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => centerOnAlert(al)}
                  data-status={al.sev}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-left text-inherit hover:bg-[color-mix(in_srgb,var(--color-text)_5%,transparent)]"
                >
                  <StatusBadge status={al.sev}>
                    {al.sev === "critical" ? t.common.critical : t.common.warning}
                  </StatusBadge>
                  <span className="font-mono text-[13px]">
                    {fmt(al.peak, sensor.decimals)} {sensor.unit}
                  </span>
                  <span className="text-xs text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
                    {t.detail.peakExceeded}
                  </span>
                  <span className="ml-auto font-mono text-xs text-[color-mix(in_srgb,var(--color-text)_50%,transparent)]">
                    {fmtTime(al.ts)}
                  </span>
                  <span className="text-xs text-accent">{t.detail.center}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </AppContent>
    </div>
  );
}
