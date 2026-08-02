import Link from "next/link";
import { LogoMark } from "@/components/ui/icons";
import { paths } from "@/paths";

/**
 * Temporary placeholder for the app root. The Overview / Dashboard screen will
 * replace this in the pages phase; for now it links to the component gallery
 * so the design system can be reviewed.
 */
export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg px-8 text-center text-text">
      <div className="flex items-center gap-2.5">
        <LogoMark size={30} />
        <span className="font-heading text-[26px] font-medium tracking-[-0.01em]">
          Pulse
        </span>
      </div>
      <p className="max-w-[420px] text-sm text-[color-mix(in_srgb,var(--color-text)_60%,transparent)]">
        Design system et composants UI de base en place. Le dashboard et les
        écrans arrivent à l&apos;étape suivante.
      </p>
      <Link href={paths.components} className="text-accent underline underline-offset-4">
        Voir la galerie de composants →
      </Link>
    </div>
  );
}