import type { ReactNode } from "react";
import type { Bi } from "@/lib/lunar/atlas/types";
import type { View } from "./copy";

/** Bilingual by default: Thai leads, English follows in a quieter voice. */
export function Tx({ t, view, inline }: { t: Bi; view: View; inline?: boolean }): ReactNode {
  if (view === "th") return <span lang="th">{t.th}</span>;
  if (view === "en" || t.th === t.en) return <span lang="en">{t.en}</span>;
  return (
    <>
      <span lang="th">{t.th}</span>
      {inline ? <span className="atl-sep"> · </span> : null}
      <span lang="en" className={inline ? "atl-en-inline" : "atl-en"}>
        {t.en}
      </span>
    </>
  );
}
