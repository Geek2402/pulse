"use client";

import { useLanguage } from "@/app/providers";
import type { Lang } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The two language options rendered by the toggle. */
const OPTIONS: Lang[] = ["fr", "en"];

/**
 * Two-segment FR/EN toggle styled per the Nocturne design (bordered pair,
 * accent-tinted active option). Persists via `useLanguage` (`pulse-lang`).
 */
export default function LangToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="inline-flex w-fit self-start overflow-hidden rounded-md border border-divider">
      {OPTIONS.map((opt, i) => {
        const active = lang === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => setLang(opt)}
            aria-pressed={active}
            className={cn(
              "cursor-pointer border-0 bg-transparent px-[11px] py-[5px] text-xs font-medium transition-colors",
              i > 0 && "border-l border-divider",
              active
                ? "bg-accent/15 text-accent"
                : "text-[color-mix(in_srgb,var(--color-text)_60%,transparent)] hover:text-text",
            )}
          >
            {opt.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
