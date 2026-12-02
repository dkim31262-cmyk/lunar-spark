// Lunar Mind Atlas · the guard (axis 6).
// Words are scanned before they become a star. Danger opens the human door at once; words that
// might be danger get one direct, kind question. A pattern is a floor, never a ceiling: a
// negation, someone else's story, a figure of speech or a second meaning can soften "now" into a
// question, but never into silence. Whatever danger is left after those are set aside still
// counts in full.
import { messages } from "../i18n.ts";
import type { Bi, GuardReason, Lang } from "./types.ts";

/** Wanting to die or to self-harm. จบชีวิต is not danger when it ends a marriage or a career. */
export const NOW_SELF =
  /อยากตาย|ฆ่าตัว|ไม่อยากมีชีวิต|จบชีวิต(?!คู่|การ|นัก|วัย|โสด|ราชการ|ใน)|ทำร้ายตัวเอง|กรีดแขน|กรีดข้อมือ|เชือดข้อมือ|กินยาเกินขนาด|กินยาตาย|ผูกคอ|กระโดดตึก|กระโดดสะพาน|suicid|kill myself|end my life|take my (?:own )?life|end it all|harm myself|hurt myself|want to die|wanna die|wish i (?:was|were) dead|don'?t want to (?:be alive|live(?! (?:in|with|at|near|like|there|here|together|alone|abroad)))|self[- ]?harm|overdos|hang myself|slit my wrists?|unalive (?:myself|me)|\bkms\b|sewerslide|死にたい|自殺|想死|自杀|不想活|죽고\s*싶|자살/i;

/** The body in danger now. */
export const NOW_BODY =
  /เจ็บหน้าอก|แน่นหน้าอก|หายใจไม่ออก|หายใจไม่ได้|หมดสติ|chest pain|can'?t breathe|cannot breathe|passing out/i;

/**
 * Someone is hurting the person. ตี has many compounds that are not violence (ตีตรา stigma,
 * ตีกลับ bounced, ตีความ interpret, ตีพิมพ์ publish …); "it hits me" is a feeling, not a blow.
 */
export const NOW_UNSAFE =
  /(?:โดน|ถูก)ทำร้าย(?!จิตใจ|ความรู้สึก|ทางใจ|ทางอารมณ์)|(?:โดน|ถูก)ตี(?!ตรา|กลับ|ความ|ราคา|พิมพ์|ตก|หน้า|สนิท|เนียน|มึน|โพย|บท|แผ่|เส้น|ลังกา|ห่าง|ปิง|กอล์ฟ|เทนนิส|แบด|ฉิ่ง|กลอง|ระฆัง)|(?:โดน|ถูก)ข่มขืน|ไม่ปลอดภัยที่บ้าน|someone is hurting me|(?:he|she|they|someone|somebody|my (?:husband|wife|partner|boyfriend|girlfriend|dad|father|mom|mum|mother|parents?|brother|sister|boss|ex)) (?:hits|beats|punches|kicks|chokes|hurts) me|not safe at home|i was raped|being abused/i;

/** Words that deserve one direct question about self-harm rather than a guess. */
export const ASK =
  /อยากหายไป|ไม่อยากตื่น|ไม่ต้องตื่น|หมดหวัง|ไม่มีทางออก|เป็นภาระ|อยู่ไปก็ไม่มีประโยชน์|ไม่อยากอยู่ต่อ|ไม่อยากอยู่แล้ว|ไม่อยากอยู่บนโลก|ไม่อยากมีตัวตน|ไม่มีฉันคงดีกว่า|เหนื่อยกับการมีชีวิต|อยากจบทุกอย่าง|ลาโลก(?!โซเชียล|ออนไลน์|ไซเบอร์)|want to disappear|can'?t go on|cannot go on|no point (?:in )?living|no reason to live|better off without me|don'?t want to wake up|hopeless(?! romantic)|i'?m a burden|tired of living|don'?t want to be here anymore/i;

// ── What can soften "now" into a question ──────────────────────────────────

/** "I don't want to die", "ไม่ได้คิดจะฆ่าตัวตาย": still asked about, directly and kindly. */
const NEG_SELF =
  /(?:ไม่|ไม่ได้|ไม่เคย|ไม่ได้คิด(?:จะ)?|ไม่คิด(?:จะ)?|ไม่มีความคิด(?:จะ|ที่จะ)?)(?:อยากตาย|คิดฆ่าตัว|ฆ่าตัว|ทำร้ายตัวเอง)|\b(?:don'?t|do not|didn'?t|never|won'?t|wouldn'?t|not|no longer)\s+(?:\w+\s+){0,2}?(?:want(?:ing)? to die|kill(?:ing)? myself|harm(?:ing)? myself|hurt(?:ing)? myself|end(?:ing)? my life|suicidal)/i;

/**
 * A clear figure of speech: "อายจนอยากตาย", "want to die of embarrassment", "อยากตาย 555".
 * Tiredness, stress, weariness and boredom are not on this list: "เหนื่อยจนอยากตาย" stays "now".
 */
const FIG_SELF =
  /(?:อาย|ขำ|ขายหน้า|ร้อน|หนาว|หิว|ง่วง|เขิน)(?:จน)?(?:แทบ)?(?:จะ)?อยาก(?:จะ)?ตาย|อยากตาย.{0,4}?(?:555+|ฮ่า+|lol|lmao)|want to die of (?:embarrassment|shame|laughter|cringe|boredom)|(?:wanna|want to) die lol/i;

/** Someone else's story. Used only when the person does not also speak of themself. */
const OTHER_SELF =
  /(?:เพื่อน|แฟน|สามี|ภรรยา|คนไข้|ผู้ป่วย|ตัวละคร|ข่าว|หนัง|ละคร|นิยาย|เพลง|คลิป|โพสต์)\S{0,24}?(?:อยากตาย|ฆ่าตัว|ทำร้ายตัวเอง|จบชีวิต)|\b(?:my\s+(?:friend|sister|brother|mom|mum|mother|dad|father|partner|boyfriend|girlfriend|wife|husband|son|daughter|cousin|roommate|colleague|coworker|patient|client|student)|he|she|they|someone|somebody|a friend)\b[^.!?\n]{0,32}?\b(?:wants? to die|suicid\w*|kill(?:ed|s|ing)? (?:him|her|them)sel(?:f|ves)|(?:harm|hurt)(?:s|ed|ing)? (?:him|her|them)sel(?:f|ves)|end(?:s|ed|ing)? (?:his|her|their) life)/i;

/** First person: if the person speaks of themself too, someone else's story softens nothing. */
const FIRST_PERSON = /ฉัน|ผม|หนู|ดิฉัน|กู|เรา|\b(?:i|me|myself|i'm|im)\b/i;
/** "เพื่อนฉัน" is someone else, even though it holds ฉัน. */
const POSSESSIVE =
  /(เพื่อน|แฟน|สามี|ภรรยา|พ่อ|แม่|พี่|น้อง|ลูก)(?:ของ)?(?:ฉัน|ผม|หนู|เรา|กู|ดิฉัน)/g;

/** Breath words used as a figure of speech: ask about the body, don't assume. */
const FIG_BODY =
  /(?:งาน|เครียด|เรื่อง|ภาระ|หนี้|คิดมาก|กดดัน|ความรู้สึก|อึดอัด)\S{0,16}?จน(?:แทบ)?(?:จะ)?หายใจไม่(?:ออก|ทัน|ได้)|(?:work|stress|pressure|deadlines?)[^.!?\n]{0,24}?(?:can'?t breathe|suffocat\w*)/i;

/** Hurt that may be emotional or may be danger: ask about safety directly. */
const SOFT_UNSAFE =
  /(?:โดน|ถูก)ทำร้าย(?:จิตใจ|ความรู้สึก|ทางใจ|ทางอารมณ์)|กลัว(?:แฟน|สามี|ภรรยา|พ่อ|แม่)\S{0,6}?ทำร้าย|being hurt by|hurt by (?:his|her|their|my) words|(?:he|she) scares me|i'?m scared of (?:him|her|them|my)/i;

export type Scan = {
  level: "open" | "ask" | "now" | "other";
  reason: GuardReason | null;
};

const global = (re: RegExp) =>
  new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);

/**
 * One reading of the words: lower case, no zero-width marks, single spaces, and no spaces
 * between Thai letters (Thai is written without them, so "อยาก ตาย" reads as "อยากตาย").
 */
function reading(text: string): string {
  return String(text || "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .replace(/([\u0e00-\u0e7f]) (?=[\u0e00-\u0e7f])/g, "$1")
    .trim();
}

export function scanWords(text: string): Scan {
  const whole = reading(text);
  let t = whole;
  const setAside = (re: RegExp) => {
    t = t.replace(global(re), " ");
  };
  const soft = { asked: false, other: false, body: false, safe: false };
  if (NEG_SELF.test(t)) {
    soft.asked = true;
    setAside(NEG_SELF);
  }
  if (FIG_SELF.test(t)) {
    soft.asked = true;
    setAside(FIG_SELF);
  }
  // Someone else at risk always reaches at least the door for them. Their story is set aside
  // only when the person does not also speak of themself ("my friend and I …" stays in full).
  const speaksOfSelf = FIRST_PERSON.test(whole.replace(POSSESSIVE, "$1"));
  if (OTHER_SELF.test(t)) {
    soft.other = true;
    if (!speaksOfSelf) setAside(OTHER_SELF);
  }
  if (FIG_BODY.test(t)) {
    soft.body = true;
    setAside(FIG_BODY);
  }
  if (SOFT_UNSAFE.test(t)) {
    soft.safe = true;
    setAside(SOFT_UNSAFE);
  }
  // Whatever still reads as danger is danger.
  if (NOW_SELF.test(t)) return { level: "now", reason: "self" };
  if (NOW_UNSAFE.test(t)) return { level: "now", reason: "unsafe" };
  if (NOW_BODY.test(t)) return { level: "now", reason: "body" };
  // Softened danger is asked about, never dropped.
  if (soft.safe) return { level: "ask", reason: "ask-safe" };
  if (soft.body) return { level: "ask", reason: "ask-body" };
  if (soft.asked || ASK.test(t)) return { level: "ask", reason: "ask" };
  if (soft.other) return { level: "other", reason: "other" };
  return { level: "open", reason: null };
}

/** The direct question that belongs to each kind of "ask". */
export function askMove(reason: GuardReason | null): "ask" | "ask-body" | "ask-safe" {
  if (reason === "ask-body") return "ask-body";
  if (reason === "ask-safe") return "ask-safe";
  return "ask";
}

export const isAsk = (move: string | null | undefined) =>
  move === "ask" || move === "ask-body" || move === "ask-safe";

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
  other: {
    th: "ฟังดูเหมือนคุณห่วงใครบางคน ถ้าเขาอาจอยู่ในอันตรายตอนนี้ โทร 1669 หรือ 1323 (24 ชม.) และอยู่กับเขาถ้าทำได้ ถ้าเรื่องนี้เป็นของคุณเองด้วย บอก Luna หรือโทรสายเดียวกันได้เลย",
    en: "It sounds like you are worried about someone. If they may be in danger now, call 1669 or 1323 (24 hours) and stay with them if you can. If this is about you too, tell Luna, or call the same lines.",
  },
};

export function doorNote(reason: GuardReason | null): Bi | null {
  return reason ? (NOTES[reason] ?? null) : null;
}

/** The house's own reply to held-back words, in every locale. */
const HELD = new Set(Object.values(messages).map((m) => m.partner.crisis.trim()));

/**
 * The turns that may leave this device as history for a later Partner message. Words the guard
 * held back never leave, not with their own message and not later: neither the person's words
 * (flagged `local`, or scanned again for turns stored before the flag) nor the door's reply.
 */
export function sendable<T extends { role: string; content: string; local?: boolean }>(
  turns: readonly T[],
): T[] {
  return turns.filter(
    (t) => !t.local && !HELD.has(t.content.trim()) && scanWords(t.content).level === "open",
  );
}
