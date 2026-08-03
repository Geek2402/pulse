"use client";

import Link from "next/link";
import { useLanguage } from "@/app/providers";
import { fmt, localized } from "@/lib/format";
import { statusLabel, statusOf } from "@/lib/status";
import type { Sensor } from "@/lib/types";
import { paths } from "@/paths";
import { SensorTypeIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/status-badge";
import { Sparkline } from "./sparkline";

/**
 * Sensor card — one sensor in the dashboard grid: type icon, bilingual name +
 * location, big mono value + unit, trend sparkline, status badge and a
 * relative timestamp. The whole card links to the sensor detail
 * (Design/DESIGN_SYSTEM.md §2). Status treatments come from `data-status`.
 */
export function SensorCard({
  sensor,
  history,
  tsLabel,
}: {
  sensor: Sensor;
  history: number[];
  tsLabel: string;
}) {
  const { lang } = useLanguage();
  const status = statusOf(sensor);
  const valueDisplay = sensor.offline ? "—" : fmt(sensor.value, sensor.decimals);

  return (
    <Link
      href={paths.sensorDetail(sensor.id)}
      data-status={status}
      data-type={sensor.type}
      className="sensor-card relative flex cursor-pointer flex-col gap-[9px] rounded-md bg-surface p-[14px] text-inherit no-underline"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-px flex flex-none text-[var(--sc)]">
          <SensorTypeIcon type={sensor.type} size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="overflow-hidden font-heading text-sm font-medium leading-[1.15] text-ellipsis whitespace-nowrap md:text-[13px] xl:text-sm">
            {localized(sensor.name, lang)}
          </div>
          <div className="overflow-hidden text-[11px] text-ellipsis whitespace-nowrap text-[color-mix(in_srgb,var(--color-text)_50%,transparent)]">
            {localized(sensor.loc, lang)}
          </div>
        </div>
        <StatusBadge status={status}>{statusLabel(status, lang)}</StatusBadge>
      </div>

      <div className="mt-px flex items-baseline gap-1.5">
        <span
          data-val
          className="font-mono text-[32px] leading-none font-semibold tracking-[-0.02em] md:text-[27px] lg:text-[30px] xl:text-[34px]"
        >
          {valueDisplay}
        </span>
        <span className="font-mono text-[13px] font-medium text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
          {sensor.unit}
        </span>
      </div>

      <Sparkline data={history} offline={sensor.offline} />

      <div className="flex items-center gap-1.5 text-[11px] text-[color-mix(in_srgb,var(--color-text)_45%,transparent)]">
        <span className="size-[5px] flex-none rounded-full bg-[var(--sc)]" />
        <span>{tsLabel}</span>
      </div>
    </Link>
  );
}
