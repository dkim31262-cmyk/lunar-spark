// Lunar Mind Atlas · translate(state) → the room. Pure data; the UI only draws it.
// One channel per layer so the signals never blur:
//   heart → the sea in the window and the lamp      mind → the fog and the desk trays
//   soul  → stars, gold seams and the plant         spirit → the moon's phase
//   guard → the human door                          the figure's posture is the fold of all four
//   the lantern → holes and shadows the person named, lit and never filled
import { getMove } from "./moves.ts";
import type { AtlasState, Bi, Focus, Landmark, Layer, Mark, Verdict } from "./types.ts";

export type Spot = "bench" | "chair" | "desk" | "wall" | "nook" | "door" | "center" | "lantern";
export type Pose = "stand" | "sit" | "curl" | "rest";

/** u, v are 0..1 inside the wall region the room assigns to stars or seams. */
export type Star = { id: string; u: number; v: number; r: number; gold: boolean; mark: Mark };
export type Seam = { id: string; points: [number, number][]; mark: Mark };
/** index counts within its kind, so the room can give each hole and each shadow its own place. */
export type LandmarkView = {
  id: string;
  kind: Landmark["kind"];
  verdict: Verdict;
  index: number;
  lit: boolean;
  bi: Bi;
};

export type Scene = {
  sea: number;
  chop: number;
  mist: boolean;
  breath: boolean;
  lamp: number;
  fog: number;
  facts: number;
  guesses: number;
  stars: Star[];
  seams: Seam[];
  landmarks: LandmarkView[];
  hairline: boolean;
  plant: number;
  moon: number;
  lit: Focus | null;
  door: "closed" | "glow" | "open";
  night: boolean;
  spot: Spot;
  pose: Pose;
  lift: number;
};

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seeded(seed: number) {
  let t = seed || 1;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const GOLD = new Set<Mark["kind"]>(["value", "chapter", "light"]);
const SPOT: Record<Focus, Spot> = {
  window: "bench",
  cushion: "bench",
  lamp: "chair",
  desk: "desk",
  wall: "wall",
  seam: "nook",
  door: "door",
  plant: "bench",
  lantern: "lantern",
};

const VERDICT_WORD: Record<Verdict, Bi> = {
  unlit: { th: "ยังไม่ได้ส่อง", en: "not lit yet" },
  unknown: { th: "ส่องไว้ ยังไม่ตัดสิน", en: "lit, not decided" },
  shelter: { th: "ที่หลบภัย", en: "a shelter" },
  close: { th: "หลุมที่ค่อยๆ ปิด", en: "a hole to close slowly" },
  shade: { th: "ร่มเงา", en: "shade" },
  "step-out": { th: "เงาที่ก้าวออกมาได้", en: "a shadow to step out of" },
};

const SIGN_WORD: Record<string, Record<string, Bi>> = {
  "walk-or-fall": {
    walk: { th: "เดินลงไปเองและขึ้นมาได้", en: "walked into, and climbed out of" },
    fall: { th: "ตกลงไปและขึ้นยาก", en: "fallen into, hard to climb out of" },
    both: { th: "บางทีเดิน บางทีตก", en: "sometimes walked, sometimes fallen" },
  },
  "gives-takes": {
    guards: { th: "กันได้เยอะ เอาไปน้อย", en: "guards a lot, takes little" },
    takes: { th: "กันได้นิดเดียว เอาไปเยอะ", en: "guards little, takes a lot" },
    unclear: { th: "ยังบอกไม่ได้ว่ากันหรือเอาไป", en: "not yet clear what it guards or takes" },
  },
  "cool-or-block": {
    cools: { th: "ให้ร่มและได้พัก", en: "shades, lets you rest" },
    blocks: { th: "บังแสงที่ต้องการ", en: "blocks light you need" },
    both: { th: "บางทีให้ร่ม บางทีบังแสง", en: "sometimes shade, sometimes blocking" },
  },
  "cast-by": {
    part: { th: "ทอดจากส่วนหนึ่งของเรา", en: "cast by a part of you" },
    old: { th: "ทอดจากเรื่องเก่า", en: "cast by something old" },
    voice: { th: "ทอดจากเสียงของคนอื่น", en: "cast by someone else's voice" },
    unknown: { th: "ยังไม่รู้ว่าทอดจากอะไร", en: "not yet known what casts it" },
  },
};

/** The landmark in words, for the room's caption: its name, what the person said it is, and their answers. */
export function describeLandmark(lm: Landmark): Bi {
  const kind = lm.kind === "hole" ? { th: "หลุม", en: "Hole" } : { th: "เงา", en: "Shadow" };
  const signs = Object.entries(lm.signs)
    .map(([q, a]) => SIGN_WORD[q]?.[a])
    .filter((x): x is Bi => !!x);
  const v = VERDICT_WORD[lm.verdict];
  return {
    th: [kind.th, `“${lm.name}”`, v.th, ...signs.map((x) => x.th)].join(" · "),
    en: [kind.en, `“${lm.name}”`, v.en, ...signs.map((x) => x.en)].join(" · "),
  };
}

export function translate(s: AtlasState): Scene {
  const move = getMove(s.move);
  const focus: Focus | null = s.stage === "arrive" ? null : (move?.focus ?? null);
  const spot: Spot = s.stage === "arrive" || !focus ? "center" : SPOT[focus];
  const standing =
    spot === "door" ||
    spot === "wall" ||
    spot === "nook" ||
    spot === "center" ||
    spot === "lantern";
  let pose: Pose = standing ? "stand" : "sit";
  if (s.stage === "rest") pose = "rest";
  else if (s.tide === "high" && !standing) pose = "stand";
  else if (s.tide === "low" && !standing) pose = "curl";

  const starMarks = s.marks
    .filter((m) => m.kind !== "knot" && m.kind !== "fact" && m.kind !== "guess")
    .slice(-24);
  const stars: Star[] = starMarks.map((mark, i) => {
    const h = hash(mark.id);
    const u = 0.06 + ((i * 0.618034 + (h % 97) / 970) % 1) * 0.88;
    const v = 0.12 + (((h >>> 8) % 1000) / 1000) * 0.76;
    const r = mark.kind === "value" ? 1 : GOLD.has(mark.kind) ? 0.85 : 0.6;
    return { id: mark.id, u, v, r, gold: GOLD.has(mark.kind), mark };
  });

  const seams: Seam[] = s.marks
    .filter((m) => m.kind === "knot")
    .slice(-6)
    .map((mark, i) => {
      const rnd = seeded(hash(mark.id));
      let u = 0.12 + ((i * 0.37 + rnd() * 0.2) % 0.76);
      let v = 0.08 + rnd() * 0.12;
      const points: [number, number][] = [[u, v]];
      for (let k = 0; k < 5; k += 1) {
        u = Math.min(0.96, Math.max(0.04, u + (rnd() - 0.5) * 0.22));
        v = Math.min(0.96, v + 0.12 + rnd() * 0.08);
        points.push([u, v]);
      }
      return { id: mark.id, points, mark };
    });

  const seen = { hole: 0, shadow: 0 };
  const landmarks: LandmarkView[] = s.landmarks.map((lm) => ({
    id: lm.id,
    kind: lm.kind,
    verdict: lm.verdict,
    index: seen[lm.kind]++,
    lit: s.lit === lm.id && focus === "lantern",
    bi: describeLandmark(lm),
  }));

  const count = s.marks.length;
  let plant = count >= 10 ? 4 : count >= 6 ? 3 : count >= 3 ? 2 : count >= 1 ? 1 : 0;
  if (s.visit > 1) plant = Math.max(plant, 1);

  const fold = (s.heard + s.clarity + s.openness) / 3;
  const door: Scene["door"] =
    s.guard.level === "now" || s.stage === "door"
      ? "open"
      : s.guard.level === "open"
        ? "closed"
        : "glow";

  return {
    sea: s.tide === "high" ? 1 : s.tide === "low" ? -1 : 0,
    chop: s.tide === "high" ? 1 : s.tide === "low" ? 0.1 : 0.3,
    mist: s.tide === "unknown",
    breath: s.move === "exhale",
    lamp:
      s.stage === "arrive" && s.turn === 0 ? 0.25 : Math.round((0.3 + 0.7 * s.heard) * 100) / 100,
    fog: Math.round(0.6 * Math.pow(1 - s.clarity, 1.3) * 100) / 100,
    facts: Math.min(6, s.marks.filter((m) => m.kind === "fact").length),
    guesses: Math.min(6, s.marks.filter((m) => m.kind === "guess").length),
    stars,
    seams,
    landmarks,
    hairline: s.tide === "high",
    plant,
    moon: Math.round((0.12 + 0.88 * s.openness) * 100) / 100,
    lit: focus,
    door,
    night: s.stage === "rest",
    spot,
    pose,
    lift: Math.round((0.35 + 0.65 * fold) * 100) / 100,
  };
}

const TIDE_WORD: Record<AtlasState["tide"], Bi> = {
  high: { th: "น้ำขึ้นสูง", en: "High tide" },
  shore: { th: "น้ำพอดีฝั่ง", en: "Tide at the shore" },
  low: { th: "น้ำลงต่ำ", en: "Low tide" },
  unknown: { th: "ยังไม่ได้บอกระดับน้ำ", en: "Tide not named yet" },
};

/** Mirror words for each layer. Words, never numbers: a mirror, not a score. */
export function mirror(s: AtlasState): Record<Layer, Bi> {
  const heard: Bi =
    s.heard < 0.35
      ? { th: "เพิ่งเริ่มฟัง", en: "listening has begun" }
      : s.heard < 0.7
        ? { th: "มีคนฟังอยู่", en: "someone is listening" }
        : { th: "ได้ยินแล้ว", en: "heard" };
  const t = TIDE_WORD[s.tide];
  const mind: Bi =
    s.clarity < 0.35
      ? { th: "หมอกหนา", en: "Thick fog" }
      : s.clarity < 0.65
        ? { th: "หมอกบาง", en: "Thin fog" }
        : { th: "มองเห็นทาง", en: "Clear enough to see" };
  const n = s.marks.length;
  const base: Bi = n
    ? { th: `${n} รอยบนแผนที่`, en: `${n} ${n === 1 ? "mark" : "marks"} on the map` }
    : { th: "ยังไม่มีรอยบนแผนที่", en: "No marks on the map yet" };
  const named = [...new Set(s.landmarks.map((l) => l.verdict))]
    .filter((v) => v !== "unlit")
    .map((v) => VERDICT_WORD[v]);
  const parts: Bi[] = [...(n || !named.length ? [base] : []), ...named];
  const soul: Bi = {
    th: parts.map((x) => x.th).join(" · "),
    en: parts.map((x) => x.en).join(" · "),
  };
  const moon = 0.12 + 0.88 * s.openness;
  const spirit: Bi =
    moon < 0.3
      ? { th: "จันทร์เสี้ยว", en: "Crescent moon" }
      : moon < 0.55
        ? { th: "จันทร์ครึ่งดวง", en: "Half moon" }
        : moon < 0.85
          ? { th: "จันทร์ข้างขึ้น", en: "Waxing moon" }
          : { th: "จันทร์เต็มดวง", en: "Full moon" };
  return {
    heart: { th: `${t.th} · ${heard.th}`, en: `${t.en} · ${heard.en}` },
    mind,
    soul,
    spirit,
  };
}
