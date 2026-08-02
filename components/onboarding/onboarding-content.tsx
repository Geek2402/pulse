"use client";

import Link from "next/link";
import { useLanguage } from "@/app/providers";
import { getDict } from "@/lib/dictionaries/dictionary";
import { paths } from "@/paths";
import { Button } from "@/components/ui/button";
import { LogoMark, PlusIcon } from "@/components/ui/icons";
import LangToggle from "@/components/ui/lang-toggle";

/**
 * Onboarding / empty state — a centered first-run screen with a single clear
 * "add a sensor" action and a soft accent radial glow (Design reference
 * PulseEmpty). No sidebar until a sensor exists.
 */
export function OnboardingContent() {
  const { lang } = useLanguage();
  const t = getDict(lang);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-bg p-10 text-text">
      <div className="absolute top-5 right-6 z-10">
        <LangToggle />
      </div>
      <div className="pointer-events-none absolute inset-0 [background:radial-gradient(circle_at_50%_42%,color-mix(in_srgb,var(--color-accent)_10%,transparent),transparent_60%)]" />

      <div className="relative flex max-w-[480px] flex-col items-center gap-2 text-center">
        <div className="mb-3 flex items-center gap-[11px]">
          <LogoMark size={30} />
          <span className="font-heading text-[26px] font-medium tracking-[-0.01em]">
            {t.shell.brand}
          </span>
        </div>
        <h1 className="text-[32px]">{t.onboarding.title}</h1>
        <p className="mt-1.5 mb-2 text-[15px] leading-[1.6] text-[color-mix(in_srgb,var(--color-text)_62%,transparent)]">
          {t.onboarding.body}
        </p>
        <Button variant="primary" asChild className="px-[22px] py-[11px] text-[15px]">
          <Link href={paths.sensors}>
            <PlusIcon size={17} />
            {t.onboarding.addSensor}
          </Link>
        </Button>
        <div className="mt-[34px] flex gap-[26px] text-xs text-[color-mix(in_srgb,var(--color-text)_45%,transparent)]">
          <Feature color="var(--st-nominal)" label={t.onboarding.featureStreaming} />
          <Feature color="var(--st-warning)" label={t.onboarding.featureReplay} />
          <Feature color="var(--color-accent)" label={t.onboarding.featureAlerts} />
        </div>
      </div>
    </div>
  );
}

/** A single labelled feature dot in the onboarding footer. */
function Feature({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-[7px]">
      <span className="size-[7px] rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}
