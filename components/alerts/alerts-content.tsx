"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { fmt, localized, relativeTimeCoarse } from "@/lib/format";
import { ALERTS_SEED } from "@/lib/mock-data";
import { SEED_SENSORS } from "@/lib/sensors";
import type { AlertSeverity } from "@/lib/types";
import { paths } from "@/paths";
import { AppContent } from "@/components/shell/app-shell";
import { AppHeader } from "@/components/shell/app-header";
import { CheckIcon } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/segmented";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";

/** Resolves a sensor detail href from an alert's (French) sensor name. */
function detailHref(nameFr: string): string {
  const match = SEED_SENSORS.find((s) => s.name.fr === nameFr);
  return match ? paths.sensorDetail(match.id) : paths.sensors;
}

/**
 * Alert center — a dense, filterable table of active and historical threshold
 * breaches, with an "all clear" empty state (Design reference PulseAlerts).
 */
export function AlertsContent() {
  const { lang } = useLanguage();
  const t = getDict(lang);

  const [scope, setScope] = useState<"active" | "all">("active");
  const [severity, setSeverity] = useState<AlertSeverity | "all">("all");
  const [sensor, setSensor] = useState<string>("all");

  // Unique sensor names, keyed by the stable French string.
  const sensorNames = useMemo(() => {
    const seen = new Map<string, (typeof ALERTS_SEED)[number]["sensorName"]>();
    for (const a of ALERTS_SEED) if (!seen.has(a.sensorName.fr)) seen.set(a.sensorName.fr, a.sensorName);
    return [...seen.values()];
  }, []);

  const rows = ALERTS_SEED.filter(
    (a) =>
      (scope === "all" || a.active) &&
      (severity === "all" || a.severity === severity) &&
      (sensor === "all" || a.sensorName.fr === sensor),
  );

  return (
    <>
      <AppHeader
        kicker={t.alerts.kicker}
        title={t.alerts.title}
        meta={
          <span>
            <span className="font-mono text-[15px] font-semibold">{rows.length}</span>{" "}
            <span className="text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
              {t.alerts.alertsShown}
            </span>
          </span>
        }
        actions={
          <>
            <Segmented
              value={scope}
              onChange={setScope}
              className="w-full [&>button]:flex-1 lg:w-auto lg:[&>button]:flex-none"
              options={[
                { value: "active", label: t.alerts.scopeActive },
                { value: "all", label: t.alerts.scopeAll },
              ]}
            />
            <Select
              value={severity}
              onChange={setSeverity}
              ariaLabel={t.alerts.anySeverity}
              className="min-w-[130px]"
              options={[
                { value: "all", label: t.alerts.anySeverity },
                { value: "critical", label: t.common.critical },
                { value: "warning", label: t.common.warning },
              ]}
            />
            <Select
              value={sensor}
              onChange={setSensor}
              ariaLabel={t.alerts.allSensors}
              options={[
                { value: "all", label: t.alerts.allSensors },
                ...sensorNames.map((n) => ({ value: n.fr, label: localized(n, lang) })),
              ]}
            />
          </>
        }
      />
      <AppContent>
        {rows.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>{t.alerts.colSensor}</th>
                <th>{t.alerts.colSeverity}</th>
                <th>{t.alerts.colReadingThreshold}</th>
                <th>{t.alerts.colTriggered}</th>
                <th>{t.alerts.colDurationState}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((a, i) => (
                <tr key={i}>
                  <td>
                    <div className="font-medium">{localized(a.sensorName, lang)}</div>
                    <div className="text-[11px] text-[color-mix(in_srgb,var(--color-text)_50%,transparent)]">
                      {localized(a.loc, lang)}
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={a.severity}>
                      {a.severity === "critical" ? t.common.critical : t.common.warning}
                    </StatusBadge>
                  </td>
                  <td className="font-mono">
                    {fmt(a.value, a.value % 1 === 0 ? 0 : 1)} / {a.threshold} {a.unit}
                  </td>
                  <td>{relativeTimeCoarse(a.triggeredAt, lang)}</td>
                  <td>
                    {a.active ? (
                      <span
                        style={{
                          color:
                            a.severity === "critical"
                              ? "var(--st-critical)"
                              : "var(--st-warning)",
                        }}
                      >
                        ● {t.alerts.active}
                      </span>
                    ) : (
                      `${t.common.resolved.toLowerCase()} · ${a.durationMin} ${t.common.minShort}`
                    )}
                  </td>
                  <td className="text-right">
                    <Link
                      href={detailHref(a.sensorName.fr)}
                      className="text-accent no-underline hover:underline"
                    >
                      {t.common.viewSensorArrow}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 px-5 py-20 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-nominal/16 text-nominal">
              <CheckIcon size={28} />
            </span>
            <div className="font-heading text-xl font-medium">{t.alerts.allClearTitle}</div>
            <div className="max-w-[360px] text-[13.5px] text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
              {t.alerts.allClearBody}
            </div>
          </div>
        )}
      </AppContent>
    </>
  );
}
