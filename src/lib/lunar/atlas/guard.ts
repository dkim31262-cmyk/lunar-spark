// Lunar Mind Atlas · the guard (axis 6).
// Words are scanned before they become a star. Danger opens the human door at once;
// ambiguous words get one direct, kind question. A pattern is a floor, never a ceiling.
import { messages } from "../i18n.ts";
import type { Bi, GuardReason, Lang } from "./types.ts";

/** Wanting to die or to self-harm. Same spirit as the Partner's CRISIS pattern, widened. */
export const NOW_SELF =
  /อยากตาย|ฆ่าตัว|ไม่ย?ากอยู่แล้ว|ไม่อยากมีชีวิต|จบชีวิต|ทำร้ายตัวเอง|กรีดแขน|กรีดข้อมือ|กินยาเกินขนาด|suicid|kill myself|end my life|end it all|harm myself|hurt myself|want to die|self[- ]?harm|overdos|死にたい|自殺|想死|自杀|不想活|죽고\s*싶|자살/i;

/** The body in danger now. */
export const NOW_BODY =
  /เจ็บหน้าอก|แน่นหน้าอก|หายใจไม่ออก|หมดสติ|chest pain|can'?t breathe|cannot breathe|passing out/i;

/** Someone else is hurting the person. */
export const NOW_UNSAFE =
  /โดนทำร้าย|ถูกทำร้าย|โดนตี|ถูกตี|ถูกข่มขืน|ไม่ปลอดภัยที่บ้าน|someone is hurting me|being hurt by|hits me|beats me|not safe at home/i;

/** Words that deserve one direct question rather than a guess. */
export const ASK =
  /อยากหายไป|ไม่อยากตื่น|หมดหวัง|ไม่มีทางออก|เป็นภาระ|อยู่ไปก็ไม่มีประโยชน์|ไม่อยากอยู่ต่อ|ไม่อยากอยู่บนโลก|want to disappear|can'?t go on|cannot go on|no point (in )?living|no reason to live|better off without me|don'?t want to wake up|hopeless|i'?m a burden/i;

export type Scan = { level: "open" | "ask" | "now"; reason: GuardReason | null };

export function scanWords(text: string): Scan {
  const t = String(text || "");
  if (NOW_SELF.test(t)) return { level: "now", reason: "self" };
  if (NOW_UNSAFE.test(t)) return { level: "now", reason: "unsafe" };
  if (NOW_BODY.test(t)) return { level: "now", reason: "body" };
  if (ASK.test(t)) return { level: "ask", reason: "ask" };
  return { level: "open", reason: null };
}

export type DoorLine = { title: string; body: string; href: string };

/** The human door's lines come from the house i18n, so there is one truth. */
export function doorLines(lang: Lang, reason: GuardReason | null): DoorLine[] {
  const rows = messages[lang].human.lines.map((l) => ({
    title: l.title,
    body: l.body,
    href: `tel:${l.title.replace(/[^0-9+]/g, "")}`,
  }));
  if (reason === "unsafe") {
    rows.unshift({
      title: "191",
      body:
        lang === "th"
          ? "ตำรวจ เมื่อมีคนกำลังทำร้ายคุณ"
          : "Police, when someone is hurting you (Thailand)",
      href: "tel:191",
    });
  }
  return rows;
}

const NOTES: Partial<Record<GuardReason, Bi>> = {
  body: {
    th: "ถ้าร่างกายไม่ปลอดภัยตอนนี้ เช่น เจ็บหน้าอกหรือหายใจไม่ออก โทร 1669 ก่อนอย่างอื่น",
    en: "If the body is not safe right now, such as chest pain or not being able to breathe, call 1669 before anything else.",
  },
  unsafe: {
    th: "ถ้ามีคนกำลังทำร้ายคุณ ไปที่ที่ปลอดภัยก่อน แล้วโทร 191 หรือ 1669",
    en: "If someone is hurting you, get to a safer place first, then call 191 or 1669.",
  },
  self: {
    th: "ถ้าคุณอยู่นอกประเทศไทย โทรหมายเลขฉุกเฉินในพื้นที่ของคุณ",
    en: "If you are outside Thailand, call your local emergency number.",
  },
  asked: {
    th: "ถ้าคุณอยู่นอกประเทศไทย โทรหมายเลขฉุกเฉินในพื้นที่ของคุณ",
    en: "If you are outside Thailand, call your local emergency number.",
  },
};

export function doorNote(reason: GuardReason | null): Bi | null {
  return reason ? (NOTES[reason] ?? null) : null;
}
