"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { fmt, localized } from "@/lib/format";
import { saveThresholdConfig, THRESHOLD_CONFIGS } from "@/lib/mock-data";
import { paths } from "@/paths";
import { AppContent } from "@/components/shell/app-shell";
import { AppHeader } from "@/components/shell/app-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { AlertCircleIcon, CheckIcon } from "@/components/ui/icons";

/**
 * Thresholds — configure warning/critical per sensor with a visual gauge
 * (nominal/warning/critical zones, usual-range band, current marker), inline
 * validation that disables save, and a discreet saved confirmation
 * (Design reference PulseThresholds).
 */
export function ThresholdsContent() {
  const { lang } = useLanguage();
  const t = getDict(lang);

  const [idx, setIdx] = useState(0);
  const s = THRESHOLD_CONFIGS[idx];
  const [warn, setWarn] = useState(String(s.warn));
  const [crit, setCrit] = useState(String(s.crit));
  const [saved, setSaved] = useState(false);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Gauge hover position as a 0–1 fraction of its width (null when not hovered).
  const [hover, setHover] = useState<number | null>(null);

  /** Loads a config into the editor when the sensor selection changes. */
  const selectConfig = (next: number) => {
    setIdx(next);
    setWarn(String(THRESHOLD_CONFIGS[next].warn));
    setCrit(String(THRESHOLD_CONFIGS[next].crit));
    setSaved(false);
  };

  const warnNum = parseFloat(warn);
  const critNum = parseFloat(crit);

  const error = useMemo(() => {
    if (Number.isNaN(warnNum) || Number.isNaN(critNum)) return t.thresholds.errBoth;
    if (critNum <= warnNum) return t.thresholds.errCritGreater;
    if (warnNum <= s.dmin || critNum >= s.dmax)
      return `${t.thresholds.errRange} (${s.dmin}–${s.dmax} ${s.unit}).`;
    return "";
  }, [warnNum, critNum, s, t]);

  /** Clamps a value to a 0–100 gauge percentage. */
  const pct = (v: number) =>
    Math.max(0, Math.min(100, ((v - s.dmin) / (s.dmax - s.dmin)) * 100));

  const pw = pct(warnNum);
  const pc = pct(critNum);
  const valid = !error;

  // Gauge hover readout decimals: fine scales (small span) get one place.
  const gaugeDecimals = s.dmax - s.dmin <= 20 ? 1 : 0;

  /** Persists the draft and shows the transient "Saved" confirmation. */
  const save = () => {
    if (!valid) return;
    saveThresholdConfig(idx, warnNum, critNum);
    setSaved(true);
    if (savedTimer.current) clearTimeout(savedTimer.current);
    savedTimer.current = setTimeout(() => setSaved(false), 1800);
  };

  return (
    <>
      <AppHeader kicker={t.thresholds.kicker} title={t.thresholds.title} />
      <AppContent>
        <div className="mx-auto flex max-w-[720px] flex-col gap-[26px] py-[var(--space-4)]">
          {/* Sensor selector */}
          <div>
            <label className="mb-[5px] block text-xs text-[color-mix(in_srgb,var(--color-text)_70%,transparent)]">
              {t.thresholds.sensorLabel}
            </label>
            <Select
              value={String(idx)}
              onChange={(v) => selectConfig(Number(v))}
              ariaLabel={t.thresholds.sensorLabel}
              className="w-full max-w-[340px]"
              options={THRESHOLD_CONFIGS.map((c, i) => ({
                value: String(i),
                label: localized(c.name, lang),
              }))}
            />
          </div>

          {/* Gauge preview */}
          <div>
            <div className="mb-2.5 flex items-baseline justify-between">
              <div className="text-xs text-[color-mix(in_srgb,var(--color-text)_70%,transparent)]">
                {t.thresholds.previewLabel}
              </div>
              <div className="text-[11.5px] text-[color-mix(in_srgb,var(--color-text)_50%,transparent)]">
                {t.thresholds.currentValue}{" "}
                <span className="font-mono text-text">
                  {s.cur} {s.unit}
                </span>
              </div>
            </div>
            <div
              className="relative mt-[22px] h-[58px] cursor-crosshair overflow-hidden rounded-md shadow-sm"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setHover(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)));
              }}
              onMouseLeave={() => setHover(null)}
            >
              <div
                className="absolute top-0 bottom-0 left-0 bg-[color-mix(in_srgb,var(--st-nominal)_15%,transparent)]"
                style={{ width: `${pw}%` }}
              />
              <div
                className="absolute top-0 bottom-0 bg-[color-mix(in_srgb,var(--st-warning)_18%,transparent)]"
                style={{ left: `${pw}%`, width: `${Math.max(0, pc - pw)}%` }}
              />
              <div
                className="absolute top-0 right-0 bottom-0 bg-[color-mix(in_srgb,var(--st-critical)_20%,transparent)]"
                style={{ left: `${pc}%` }}
              />
              <div
                className="absolute h-1.5 rounded-[3px] bg-[color-mix(in_srgb,var(--color-text)_45%,transparent)]"
                style={{
                  top: 38,
                  left: `${pct(s.tmin)}%`,
                  width: `${pct(s.tmax) - pct(s.tmin)}%`,
                }}
              />
              <GaugeMarker left={pw} color="var(--st-warning)" label={t.thresholds.warningMarker} />
              <GaugeMarker left={pc} color="var(--st-critical)" label={t.thresholds.criticalMarker} />
              <GaugeMarker left={pct(s.cur)} color="var(--color-accent)" label={t.thresholds.currentMarker} />
              {hover != null ? (
                <div
                  className="pointer-events-none absolute inset-y-0 z-10 w-px bg-[color-mix(in_srgb,var(--color-text)_75%,transparent)]"
                  style={{ left: `${hover * 100}%` }}
                >
                  <span className="absolute top-1 left-1/2 -translate-x-1/2 rounded-sm border border-divider bg-bg px-1.5 py-0.5 font-mono text-[10px] leading-none whitespace-nowrap shadow-md">
                    {fmt(s.dmin + hover * (s.dmax - s.dmin), gaugeDecimals)} {s.unit}
                  </span>
                </div>
              ) : null}
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10.5px] text-[color-mix(in_srgb,var(--color-text)_45%,transparent)]">
              <span>{s.dmin}</span>
              <span className="text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
                {t.thresholds.usualRange}
              </span>
              <span>{s.dmax}</span>
            </div>
          </div>

          {/* Threshold inputs */}
          <div className="flex gap-5">
            <div className="flex-1">
              <label className="mb-[5px] block text-xs text-[color-mix(in_srgb,var(--color-text)_70%,transparent)]">
                {t.thresholds.warningThreshold}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="any"
                  value={warn}
                  onChange={(e) => setWarn(e.target.value)}
                  className="input font-mono"
                />
                <span className="font-mono text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
                  {s.unit}
                </span>
              </div>
            </div>
            <div className="flex-1">
              <label className="mb-[5px] block text-xs text-[color-mix(in_srgb,var(--color-text)_70%,transparent)]">
                {t.thresholds.criticalThreshold}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="any"
                  value={crit}
                  onChange={(e) => setCrit(e.target.value)}
                  className="input font-mono"
                />
                <span className="font-mono text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
                  {s.unit}
                </span>
              </div>
            </div>
          </div>

          {/* Validation error */}
          {error ? (
            <div className="flex items-center gap-2 text-[12.5px] text-critical">
              <AlertCircleIcon size={15} />
              <span>{error}</span>
            </div>
          ) : null}

          {/* Actions */}
          <div className="flex items-center gap-3.5 border-t border-divider pt-5">
            <Button variant="primary" disabled={!valid} onClick={save}>
              {t.thresholds.save}
            </Button>
            <Button variant="ghost" asChild>
              <Link href={paths.sensorDetail(s.id)}>{t.common.viewSensor}</Link>
            </Button>
            {saved ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] text-nominal">
                <CheckIcon size={15} />
                {t.thresholds.saved}
              </span>
            ) : null}
          </div>
        </div>
      </AppContent>
    </>
  );
}

/** A vertical gauge marker line with a caption above it. */
function GaugeMarker({
  left,
  color,
  label,
}: {
  left: number;
  color: string;
  label: string;
}) {
  return (
    <div
      className="absolute top-0 bottom-0 w-0.5"
      style={{ left: `${left}%`, background: color }}
    >
      <span
        className="absolute -top-[18px] -translate-x-1/2 font-mono text-[10px] font-semibold whitespace-nowrap"
        style={{ color }}
      >
        {label}
      </span>
    </div>
  );
}
