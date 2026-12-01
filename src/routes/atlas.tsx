import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Atlas } from "@/components/lunar/atlas/Atlas";
import { AtlasMap } from "@/components/lunar/atlas/AtlasMap";
import atlasCss from "@/components/lunar/atlas/atlas.css?url";
import type { View } from "@/components/lunar/atlas/copy";
import { useI18n } from "@/components/lunar/Locale";
import { MoonFooter, MoonNav } from "@/components/lunar/MoonNav";

export const Route = createFileRoute("/atlas")({
  head: () => ({
    meta: [
      { title: "Lunar Mind Atlas · Lunar Spark" },
      {
        name: "description",
        content:
          "Luna Core: heart, mind, soul and spirit as one room that answers with a world, not a score. The Healing Partner's six-axis knowledge base, non-clinical.",
      },
    ],
    links: [{ rel: "stylesheet", href: atlasCss }],
  }),
  component: AtlasPage,
});

function AtlasPage() {
  const { locale } = useI18n();
  const [view, setView] = useState<View>("th");

  useEffect(() => {
    setView(locale === "th" ? "th" : "en");
  }, [locale]);

  return (
    <div className="house-root">
      <MoonNav current="atlas" />
      <main>
        <Atlas view={view} onView={setView} />
        <AtlasMap view={view} />
      </main>
      <MoonFooter />
    </div>
  );
}
