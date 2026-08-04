"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { paths } from "@/paths";
import { AppContent } from "@/components/shell/app-shell";
import { AppHeader } from "@/components/shell/app-header";
import { Button } from "@/components/ui/button";
import { Kicker } from "@/components/ui/kicker";
import { Select } from "@/components/ui/select";

/**
 * General settings — units, refresh frequency, alert sounds and browser
 * notifications, plus about, in grouped fade-ended rows with an auto-save
 * confirmation (Design reference PulseSettings).
 */
export function SettingsContent() {
  const { lang } = useLanguage();
  const t = getDict(lang);

  const [units, setUnits] = useState<"metric" | "imperial">("metric");
  const [refresh, setRefresh] = useState<"live" | "poll">("live");
  const [poll, setPoll] = useState("5");
  const [sound, setSound] = useState(true);
  const [notif, setNotif] = useState(false);
  const [flashing, setFlashing] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Shows the transient "Saved ✓" confirmation in the header. */
  const flash = () => {
    setFlashing(true);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlashing(false), 1400);
  };

  return (
    <>
      <AppHeader
        kicker={t.settings.kicker}
        title={t.settings.title}
        actions={
          <span
            className="text-xs"
            style={{
              color: flashing
                ? "var(--color-accent)"
                : "color-mix(in srgb, var(--color-text) 45%, transparent)",
            }}
          >
            {flashing ? t.settings.savedCheck : t.settings.savedAuto}
          </span>
        }
      />
      <AppContent>
        <div className="mx-auto max-w-[760px] py-[var(--space-4)]">
          {/* Display */}
          <Kicker className="mb-1">{t.settings.groupDisplay}</Kicker>
          <SettingRow title={t.settings.units} desc={t.settings.unitsDesc}>
            <div className="inline-flex overflow-hidden rounded-md border border-divider">
              {(["metric", "imperial"] as const).map((u, i) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => {
                    setUnits(u);
                    flash();
                  }}
                  className={`cursor-pointer border-0 bg-transparent px-3 py-[7px] text-[13px] ${
                    i > 0 ? "border-l border-divider" : ""
                  } ${
                    units === u
                      ? "text-accent [box-shadow:inset_0_0_0_1px_var(--color-accent)]"
                      : "text-text"
                  }`}
                >
                  {u === "metric" ? t.settings.unitsMetric : t.settings.unitsImperial}
                </button>
              ))}
            </div>
          </SettingRow>

          {/* Data stream */}
          <Kicker className="mt-[26px] mb-1">{t.settings.groupDataStream}</Kicker>
          <SettingRow title={t.settings.refresh} desc={t.settings.refreshDesc}>
            <div className="flex gap-[18px]">
              <label className="radio">
                <input
                  type="radio"
                  name="rf"
                  checked={refresh === "live"}
                  onChange={() => {
                    setRefresh("live");
                    flash();
                  }}
                />
                <span className="dot" />
                {t.settings.refreshStrict}
              </label>
              <label className="radio">
                <input
                  type="radio"
                  name="rf"
                  checked={refresh === "poll"}
                  onChange={() => {
                    setRefresh("poll");
                    flash();
                  }}
                />
                <span className="dot" />
                {t.settings.refreshPolling}
              </label>
            </div>
            <Select
              value={poll}
              disabled={refresh !== "poll"}
              onChange={(v) => {
                setPoll(v);
                flash();
              }}
              ariaLabel={t.settings.refresh}
              className="max-w-[220px]"
              options={[
                { value: "5", label: t.settings.every5 },
                { value: "15", label: t.settings.every15 },
                { value: "30", label: t.settings.every30 },
                { value: "60", label: t.settings.every60 },
              ]}
            />
          </SettingRow>

          {/* Notifications */}
          <Kicker className="mt-[26px] mb-1">{t.settings.groupNotifications}</Kicker>
          <SettingRow title={t.settings.sounds} desc={t.settings.soundsDesc}>
            <label className="switch">
              <input
                type="checkbox"
                checked={sound}
                onChange={(e) => {
                  setSound(e.target.checked);
                  flash();
                }}
              />
              <span className="track" />
              <span>{sound ? t.settings.enabledM : t.settings.disabledM}</span>
            </label>
          </SettingRow>
          <SettingRow title={t.settings.browserAlerts} desc={t.settings.browserAlertsDesc}>
            <label className="switch">
              <input
                type="checkbox"
                checked={notif}
                onChange={(e) => {
                  setNotif(e.target.checked);
                  flash();
                }}
              />
              <span className="track" />
              <span>{notif ? t.settings.enabledF : t.settings.disabledF}</span>
            </label>
          </SettingRow>

          {/* About */}
          <Kicker className="mt-[26px] mb-1">{t.settings.groupAbout}</Kicker>
          <SettingRow title={t.settings.aboutVersion} desc={t.settings.aboutDesc} center>
            <Button variant="secondary" asChild>
              <Link href={paths.onboarding}>{t.settings.techDocs}</Link>
            </Button>
          </SettingRow>
        </div>
      </AppContent>
    </>
  );
}

/** A settings row: label + description on the left, controls on the right. */
function SettingRow({
  title,
  desc,
  center,
  children,
}: {
  title: string;
  desc: string;
  center?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`rule-fade flex gap-6 py-5 last:[background:none] ${
        center ? "items-center" : "items-start"
      }`}
    >
      <div className="max-w-[340px] flex-1">
        <div className="mb-[3px] font-heading text-[15px] font-medium">{title}</div>
        <div className="text-[12.5px] leading-[1.5] text-[color-mix(in_srgb,var(--color-text)_52%,transparent)]">
          {desc}
        </div>
      </div>
      <div className="flex flex-1 flex-col items-start gap-2.5">{children}</div>
    </div>
  );
}
