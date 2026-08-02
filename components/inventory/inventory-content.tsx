"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { localized } from "@/lib/format";
import { INVENTORY_SEED, SENSOR_TYPE_ORDER } from "@/lib/mock-data";
import { SEED_SENSORS } from "@/lib/sensors";
import type { InventoryRow, SensorType } from "@/lib/types";
import { paths } from "@/paths";
import { AppContent } from "@/components/shell/app-shell";
import { AppHeader } from "@/components/shell/app-header";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { EyeIcon, PlusIcon, ThresholdsIcon, TrashIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/status-badge";

/** Resolves a sensor detail href from a row's (French) name. */
function detailHref(nameFr: string): string {
  const match = SEED_SENSORS.find((s) => s.name.fr === nameFr);
  return match ? paths.sensorDetail(match.id) : paths.sensors;
}

/** Formats today's date as dd/mm/yyyy. */
function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/**
 * Inventory — a searchable table of the sensor fleet with an "add sensor"
 * dialog, per-row detail/thresholds/delete actions and an empty state that
 * routes to onboarding (Design reference PulseInventory).
 */
export function InventoryContent() {
  const { lang } = useLanguage();
  const t = getDict(lang);

  const [rows, setRows] = useState<InventoryRow[]>(INVENTORY_SEED);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<SensorType>("temperature");
  const [loc, setLoc] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = rows.filter(
    (r) =>
      !q ||
      localized(r.name, lang).toLowerCase().includes(q) ||
      localized(r.loc, lang).toLowerCase().includes(q),
  );

  /** Creates a sensor row from the dialog form and prepends it. */
  const create = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const location = loc.trim() || "—";
    setRows((prev) => [
      {
        name: { fr: trimmed, en: trimmed },
        type,
        loc: { fr: location, en: location },
        online: false,
        last: { fr: "jamais", en: "never" },
        added: today(),
      },
      ...prev,
    ]);
    setName("");
    setLoc("");
    setType("temperature");
    setOpen(false);
  };

  /** Removes a row by identity. */
  const remove = (row: InventoryRow) =>
    setRows((prev) => prev.filter((r) => r !== row));

  return (
    <>
      <AppHeader
        kicker={t.inventory.kicker}
        title={t.inventory.title}
        actions={
          <>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.inventory.searchPlaceholder}
              className="input w-[260px]"
            />
            <Button variant="primary" onClick={() => setOpen(true)}>
              <PlusIcon size={15} />
              {t.inventory.addSensor}
            </Button>
          </>
        }
      />
      <AppContent>
        {filtered.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>{t.inventory.colName}</th>
                <th>{t.inventory.colType}</th>
                <th>{t.inventory.colLocation}</th>
                <th>{t.inventory.colConnection}</th>
                <th>{t.inventory.colLastReading}</th>
                <th>{t.inventory.colAddedOn}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={i}>
                  <td className="font-medium">{localized(r.name, lang)}</td>
                  <td>{t.sensorTypes[r.type]}</td>
                  <td className="text-[color-mix(in_srgb,var(--color-text)_70%,transparent)]">
                    {localized(r.loc, lang)}
                  </td>
                  <td>
                    <StatusBadge status={r.online ? "nominal" : "offline"}>
                      {r.online ? t.common.connected : t.common.offline}
                    </StatusBadge>
                  </td>
                  <td className="font-mono text-[12.5px]">{localized(r.last, lang)}</td>
                  <td className="font-mono text-[12.5px] text-[color-mix(in_srgb,var(--color-text)_60%,transparent)]">
                    {r.added}
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <Link href={detailHref(r.name.fr)} title={t.common.detail} className="iconbtn">
                      <EyeIcon size={16} />
                    </Link>
                    <Link href={paths.thresholds} title={t.inventory.thresholds} className="iconbtn">
                      <ThresholdsIcon size={16} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(r)}
                      title={t.common.delete}
                      className="iconbtn"
                    >
                      <TrashIcon size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3.5 px-5 py-[70px] text-center">
            <div className="font-heading text-xl font-medium">{t.inventory.emptyTitle}</div>
            <div className="max-w-[380px] text-[13.5px] text-[color-mix(in_srgb,var(--color-text)_55%,transparent)]">
              {t.inventory.emptyBody}
            </div>
            <div className="flex gap-2.5">
              <Button variant="primary" onClick={() => setOpen(true)}>
                {t.inventory.addSensor}
              </Button>
              <Button variant="secondary" asChild>
                <Link href={paths.onboarding}>{t.inventory.viewOnboarding}</Link>
              </Button>
            </div>
          </div>
        )}
      </AppContent>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={t.inventory.dialogTitle}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={create}>
              {t.inventory.createSensor}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3.5">
          <div>
            <label className="mb-[5px] block text-xs text-[color-mix(in_srgb,var(--color-text)_70%,transparent)]">
              {t.inventory.fieldName}
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.inventory.namePlaceholder}
              className="input"
              autoFocus
            />
          </div>
          <div>
            <label className="mb-[5px] block text-xs text-[color-mix(in_srgb,var(--color-text)_70%,transparent)]">
              {t.inventory.fieldType}
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as SensorType)}
              className="input"
            >
              {SENSOR_TYPE_ORDER.map((tp) => (
                <option key={tp} value={tp}>
                  {t.sensorTypes[tp]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-[5px] block text-xs text-[color-mix(in_srgb,var(--color-text)_70%,transparent)]">
              {t.inventory.fieldLocation}
            </label>
            <input
              value={loc}
              onChange={(e) => setLoc(e.target.value)}
              placeholder={t.inventory.locPlaceholder}
              className="input"
            />
          </div>
        </div>
      </Dialog>
    </>
  );
}
