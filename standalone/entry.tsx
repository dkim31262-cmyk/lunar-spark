// Standalone face of the Lunar Mind Atlas: the same components as /atlas in the house.
// Privacy: the room is kept in this browser's localStorage only. No platform snapshot, no
// network call carries the person's words; the page itself loads fonts from Google Fonts.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Atlas } from "@/components/lunar/atlas/Atlas";
import { AtlasMap } from "@/components/lunar/atlas/AtlasMap";
import type { View } from "@/components/lunar/atlas/copy";
import "@/components/lunar/atlas/atlas.css";

function App() {
  const [view, setView] = useState<View>("both");
  return (
    <>
      <Atlas view={view} onView={setView} />
      <AtlasMap view={view} />
      <p className="atl-colophon">
        <span lang="th">
          ต้นแบบจากบ้าน Lunar Spark · ไม่ใช่คลินิก · คำของคุณเก็บในเบราว์เซอร์นี้เท่านั้น
          ไม่ส่งออกไปที่ไหน · ฟอนต์โหลดจาก Google Fonts
        </span>
        <span lang="en">
          A prototype from the Lunar Spark house · not a clinic · your words stay in this browser
          only and are sent nowhere · fonts load from Google Fonts
        </span>
      </p>
    </>
  );
}

const el = document.getElementById("root");
if (el) createRoot(el).render(<App />);
