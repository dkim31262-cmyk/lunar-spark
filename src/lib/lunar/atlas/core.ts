// Lunar Mind Atlas · Luna Core.
// step(state, signal) → next state. Pure and deterministic.
// Route (sequence law + tide gate), keep (soul marks), guard (axis 6). The room is drawn
// from the result by scene.ts; the core never scores and never lowers what was earned.
import { SIT_IDS, type SitId } from "../canon.ts";
import { messages } from "../i18n.ts";
import { askMove, isAsk, scanWords } from "./guard.ts";
import { getMove, MOVES } from "./moves.ts";
import {
  STAGES,
  TIDES,
  VERDICTS,
  type AtlasState,
  type Bi,
  type Effect,
  type GuardLevel,
  type GuardReason,
  type Intent,
  type Landmark,
  type LandmarkKind,
  type Lang,
  type Mark,
  type MarkKind,
  type Move,
  type Signal,
  type Stage,
  type Tide,
} from "./types.ts";

export const ATLAS_KEY = "lunar_spark_atlas_v0";
export const BASE = { heard: 0.15, clarity: 0.2, openness: 0.15 } as const;
const MAX_MARKS = 60;
const MAX_WORDS = 140;
const MAX_LANDMARKS = 6;
const FIRST_QUESTION: Record<LandmarkKind, string> = {
  hole: "walk-or-fall",
  shadow: "cool-or-block",
};
const LANTERN_WAIT: Bi = {
  th: "ตอนนี้ขอประคองก่อน ตะเกียงจะรออยู่ตรงนี้",
  en: "Let's steady first. The lantern will wait right here.",
};
const LANTERN_LATER: Bi = {
  th: "วันนี้ห้องขอแค่อยู่เป็นเพื่อน ตะเกียงจะรอคุณในวันอื่น",
  en: "Today the room only keeps you company. The lantern will wait for another day.",
};
const LANTERN_TIDE: Bi = {
  th: "ก่อนถือตะเกียง ขอดูระดับน้ำก่อน",
  en: "Before we hold the lantern, let's check the tide.",
};
const LANTERN_SHORE: Bi = {
  th: "ตะเกียงจะรอจนคุณรู้สึกว่าอยู่พอดีฝั่ง ตอนนี้อยู่ตรงนี้ด้วยกันก่อน จะพักหรือข้ามก็ได้เสมอ",
  en: "The lantern waits until you feel you are on the shore. For now we stay here together; you can rest or skip at any time.",
};
const WAIT_SHORE: Bi = {
  th: "ไปต่อได้เมื่อคุณรู้สึกว่าอยู่พอดีฝั่ง ตอนนี้อยู่ด้วยกันก่อน เลือกใหม่ได้ทุกเมื่อ",
  en: "We can go on when you feel you are on the shore. For now we stay together; choose again any time.",
};
const LANTERN_FULL: Bi = {
  th: "แผนที่เก็บหลุมและเงาไว้หกที่แล้ว ลองส่องที่เดิมอีกครั้งไหม",
  en: "The map already holds six holes and shadows. Shall we light one from before?",
};
/** Luna's own lines outside the moves, listed for the clinical review sheet. */
export const CORE_LINES: Record<string, Bi> = {
  LANTERN_WAIT,
  LANTERN_LATER,
  LANTERN_TIDE,
  LANTERN_SHORE,
  WAIT_SHORE,
  LANTERN_FULL,
};

export function createAtlas(): AtlasState {
  return {
    v: "atlas.v1",
    turn: 0,
    visit: 1,
    stage: "arrive",
    stageTurns: 0,
    sinceTide: 0,
    tide: "unknown",
    intent: null,
    heard: BASE.heard,
    clarity: BASE.clarity,
    openness: BASE.openness,
    marks: [],
    sitting: [],
    move: null,
    used: [],
    streak: 0,
    heavier: 0,
    should: false,
    guard: { level: "open", reason: null },
    afterDoor: false,
    doorFrom: null,
    ack: null,
    inputOpen: false,
    compass: false,
    landmarks: [],
    lit: null,
    pendingKind: null,
  };
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const round = (n: number) => Math.round(n * 1000) / 1000;
/** A mirror moves only on the person's own report, up or down. Nothing else moves it. */
const mirrorTo = (cur: number, d: number | undefined, report: boolean) =>
  report && d ? round(clamp01(cur + d)) : cur;
const rough = (t: Tide) => t === "high" || t === "low";
const keep = (st: Stage): Stage =>
  st === "arrive" || st === "rest" || st === "door" ? "relate" : st;
const deep = (st: Stage) => st === "reason" || st === "meaning";
/** A tide check is labelled with a calm stage: never reason or meaning. */
const calm = (st: Stage): Stage => (deep(st) ? "relate" : keep(st));
/**
 * Readiness: reason and meaning open only on a shore the person named themselves. Unknown,
 * high and low tide stay with attunement, and after a danger door the visit stays gentle.
 * Nothing ever asks the person to say "shore"; rest, skip and the human door always work.
 */
export const ready = (s: AtlasState) => s.tide === "shore" && !s.afterDoor;
/** The stage an intention leads to. */
const intentStage = (i: Intent): Stage => (i === "reason" ? "reason" : "meaning");
/**
 * A deeper layer is open only when both hold: readiness (a shore named now) and intention (the
 * person chose this layer). Heard, clarity and openness play no part, and neither does the
 * number of answers.
 */
export const open = (s: AtlasState, st: Stage) =>
  !deep(st) || (ready(s) && s.intent !== null && intentStage(s.intent) === st);
const isTide = (t: unknown): t is Tide => (TIDES as readonly unknown[]).includes(t);
const isStage = (t: unknown): t is Stage => (STAGES as readonly unknown[]).includes(t);

function copy(s: AtlasState): AtlasState {
  return {
    ...s,
    marks: [...s.marks],
    sitting: [...s.sitting],
    used: [...s.used],
    guard: { ...s.guard },
    doorFrom: s.doorFrom ? { ...s.doorFrom } : null,
    landmarks: s.landmarks.map((l) => ({ ...l, signs: { ...l.signs } })),
  };
}

function oneLine(text: unknown): string {
  return String(text ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_WORDS);
}

function addMark(s: AtlasState, kind: MarkKind, text: string, bi?: Bi) {
  const clean = oneLine(text);
  if (!clean) return;
  const mark: Mark = {
    id: `${kind}-${s.visit}-${s.turn}-${s.marks.length}`,
    kind,
    text: clean,
    turn: s.turn,
  };
  if (bi) mark.bi = bi;
  s.marks = [...s.marks, mark].slice(-MAX_MARKS);
}

function litLandmark(s: AtlasState): Landmark | undefined {
  return s.lit ? s.landmarks.find((l) => l.id === s.lit) : undefined;
}

function apply(s: AtlasState, eff: Effect, at?: { move: string; reply: string }, report = false) {
  s.heard = mirrorTo(s.heard, eff.heard, report);
  s.clarity = mirrorTo(s.clarity, eff.clarity, report);
  s.openness = mirrorTo(s.openness, eff.openness, report);
  if (eff.choose) s.intent = eff.choose === "stay" ? null : eff.choose;
  if (eff.tide) {
    const steadying = s.stage === "regulate";
    s.tide = eff.tide;
    // Not on the shore now: a choice to go deeper is let go; it can be made again later.
    if (eff.tide !== "shore") s.intent = null;
    if (eff.tide === "shore") s.streak = 0;
    else if (rough(eff.tide) && steadying) s.streak += 1;
  }
  if (eff.still) s.streak += 1;
  if (typeof eff.streak === "number") s.streak = eff.streak;
  if (eff.flag === "should") s.should = true;
  if (eff.flag === "heavier") s.heavier += 1;
  if (eff.guard === "now") s.guard = { level: "now", reason: eff.why ?? "asked" };
  if (eff.guard === "open") s.guard = { level: "open", reason: null };
  if (eff.landmark) s.pendingKind = eff.landmark;
  const lm = litLandmark(s);
  // Only the person's own answer changes a landmark; Luna never fills, closes or removes one.
  if (lm && eff.sign && at) lm.signs = { ...lm.signs, [at.move]: at.reply };
  if (lm && eff.verdict) lm.verdict = eff.verdict;
}

/** Light a landmark named before: the newest still undecided, else the newest of all. */
function relight(s: AtlasState): AtlasState | null {
  const open = [...s.landmarks]
    .reverse()
    .find((l) => l.verdict === "unlit" || l.verdict === "unknown");
  const lm = open ?? s.landmarks[s.landmarks.length - 1];
  if (!lm) return null;
  s.lit = lm.id;
  return show(s, FIRST_QUESTION[lm.kind], "meaning");
}

function show(s: AtlasState, id: string, stage: Stage): AtlasState {
  // The one door into reason and meaning. Every road (progress, then-chains, revisits, the
  // lantern, the Compass, skip, a spent pool, a return from the door) comes through here.
  if (deep(stage) && !open(s, stage)) return hold(s);
  if (stage !== s.stage) {
    s.stage = stage;
    s.stageTurns = 0;
  } else {
    s.stageTurns += 1;
  }
  s.move = id;
  // The crossroads asks afresh: an earlier choice does not carry past it, even on a skip.
  if (id === "crossroads") s.intent = null;
  s.used = [...s.used, id].slice(-60);
  s.sinceTide = id === "tide" ? 0 : s.sinceTide + 1;
  s.inputOpen = false;
  return s;
}

function toRest(s: AtlasState): AtlasState {
  s.intent = null;
  s.streak = 0;
  s.heavier = 0;
  s.compass = false;
  if (s.guard.level === "pause" || s.guard.level === "ask")
    s.guard = { level: "open", reason: null };
  return show(s, "rest", "rest");
}

function toDoor(s: AtlasState, level: "now" | "human"): AtlasState {
  if (s.stage !== "door") s.doorFrom = { stage: s.stage, move: s.move };
  s.compass = false;
  if (level === "now" || s.guard.level === "now") {
    const reason: GuardReason = s.guard.reason ?? "self";
    s.guard = { level: "now", reason };
    if (reason !== "body") s.afterDoor = true;
    return show(s, "door-now", "door");
  }
  s.guard = { level: "human", reason: s.guard.reason ?? "human" };
  return show(s, "door", "door");
}

/** A tide check is due: never asked while unknown, or six moves since the last one. */
const tideDue = (s: AtlasState) =>
  (s.tide === "unknown" && !s.used.includes("tide")) || s.sinceTide >= 6;

/**
 * A deeper layer is not open. On a rough tide, steady. If the person chose to go deeper, check
 * the tide when a check is due; otherwise let the choice go with a word, and keep company in
 * relate. Never calls itself, never opens a deeper layer, never insists on "shore".
 */
function hold(s: AtlasState): AtlasState {
  if (rough(s.tide)) {
    s.intent = null;
    return pick(s, "regulate");
  }
  if (s.intent && !s.afterDoor && tideDue(s)) return show(s, "tide", "relate");
  if (s.intent) {
    s.ack = s.ack ?? WAIT_SHORE;
    s.intent = null;
  }
  return pick(s, "relate");
}

function pick(s: AtlasState, stage: Stage): AtlasState {
  if (stage === "rest") return toRest(s);
  if (deep(stage) && !open(s, stage)) return hold(s);
  const pool = MOVES.filter((m) => m.stage === stage && (m.auto ? m.auto(s) : true)).sort(
    (a, b) => a.priority - b.priority,
  );
  const fresh = pool.find((m) => !s.used.includes(m.id));
  if (fresh) return show(s, fresh.id, stage);
  const again = () => {
    const last = (id: string) => s.used.lastIndexOf(id);
    return [...pool].sort((a, b) => last(a.id) - last(b.id))[0];
  };
  if (stage === "regulate") return pool.length ? show(s, again().id, stage) : toRest(s);
  if (stage === "relate") {
    // After a danger door the visit keeps company, then rests. Otherwise the person chooses:
    // the crossroads is offered, and between offers relate keeps company again.
    if (s.afterDoor || !pool.length) return toRest(s);
    if (!s.used.slice(-6).includes("crossroads")) return show(s, "crossroads", "relate");
    return show(s, again().id, stage);
  }
  // The chosen layer is complete. Nothing moves on by itself: the person chooses again.
  s.intent = null;
  return show(s, "crossroads", "relate");
}

/** Sequence law: the guard first, then the tide gate, then regulate → relate → reason → meaning. */
function route(s: AtlasState, eff: Effect): AtlasState {
  if (s.guard.level === "now") return toDoor(s, "now");
  if (s.guard.level === "ask") return show(s, askMove(s.guard.reason), keep(s.stage));
  if (s.heavier >= 2) {
    s.heavier = 0;
    s.guard = { level: "pause", reason: "loop" };
    return show(s, "pause", "regulate");
  }
  if (eff.revisit && ready(s) && s.intent) {
    s.intent = "meaning";
    const lit = relight(s);
    if (lit) return lit;
  }
  if (eff.then) {
    const m = getMove(eff.then);
    if (m && (m.anyTide || m.stage === "regulate" || !rough(s.tide))) {
      return show(s, m.id, m.id === "tide" ? keep(s.stage) : m.stage);
    }
  }
  if (rough(s.tide)) {
    if (s.streak >= 3) {
      s.guard = { level: "pause", reason: "loop" };
      return show(s, "pause", "regulate");
    }
    if (s.guard.level === "pause") s.guard = { level: "open", reason: null };
    return pick(s, "regulate");
  }
  if (s.guard.level === "pause") s.guard = { level: "open", reason: null };
  // A lantern chosen before the tide was named opens on the lantern's own question.
  if (s.intent === "lantern" && ready(s)) {
    s.intent = "meaning";
    return show(s, "notice", "meaning");
  }
  const target: Stage = eff.next ?? (s.intent ? intentStage(s.intent) : "relate");
  if (deep(target) && !open(s, target)) return hold(s);
  // Ready, but a check-in is due: ask without losing the layer the person reached.
  if (deep(target) && tideDue(s)) return show(s, "tide", keep(s.stage));
  return pick(s, target);
}

function cleanSitting(raw: unknown): SitId[] {
  if (!Array.isArray(raw)) return [];
  const ok = raw.filter((x): x is SitId => (SIT_IDS as readonly unknown[]).includes(x));
  return [...new Set(ok)].slice(0, 7);
}

export function step(prev: AtlasState, sig: Signal): AtlasState {
  const s = copy(prev);
  s.ack = null;
  switch (sig.kind) {
    case "arrive": {
      s.sitting = cleanSitting(sig.sitting);
      s.tide = isTide(sig.tide) ? sig.tide : "unknown";
      s.turn += 1;
      s.stage = "arrive";
      return route(s, {});
    }
    case "reply": {
      const move = getMove(s.move);
      const reply = move?.replies.find((r) => r.id === sig.reply && (!r.when || r.when(prev)));
      if (!move || !reply) return prev;
      if (move.id === "door" || move.id === "door-now") return step(prev, { kind: "return" });
      if (reply.input && move.words) {
        s.inputOpen = true;
        return s;
      }
      s.turn += 1;
      if (reply.mark) addMark(s, reply.mark, reply.label.en, reply.label);
      apply(s, reply.effect, { move: move.id, reply: reply.id }, reply.report === true);
      if (reply.ack) s.ack = reply.ack;
      if (reply.action === "rest") return toRest(s);
      if (reply.action === "door") return toDoor(s, "human");
      if (reply.action === "compass") {
        s.compass = true;
        return s;
      }
      return route(s, reply.effect);
    }
    case "words": {
      const text = oneLine(sig.text);
      if (!text) return prev;
      const move = getMove(s.move);
      s.turn += 1;
      s.inputOpen = false;
      const scan = scanWords(text);
      // Words that carry danger never become a star on the wall.
      if (scan.level === "now") {
        s.guard = { level: "now", reason: scan.reason };
        return toDoor(s, "now");
      }
      if (scan.level === "ask") {
        s.guard = { level: "ask", reason: scan.reason };
        return show(s, askMove(scan.reason), keep(s.stage));
      }
      // Words about someone else at risk: the door opens for them, and stays open for the person.
      if (scan.level === "other") {
        s.guard = { level: "human", reason: "other" };
        return toDoor(s, "human");
      }
      if (move?.words?.creates === "landmark") {
        if (s.landmarks.length >= MAX_LANDMARKS) {
          s.ack = LANTERN_FULL;
          return route(s, { revisit: true });
        }
        const kind: LandmarkKind = s.pendingKind ?? "hole";
        const lm: Landmark = {
          id: `${kind}-${s.visit}-${s.turn}`,
          kind,
          name: text.slice(0, 60),
          verdict: "unlit",
          signs: {},
          turn: s.turn,
          visit: s.visit,
        };
        s.landmarks = [...s.landmarks, lm];
        s.lit = lm.id;
        s.pendingKind = null;
        return show(s, FIRST_QUESTION[kind], "meaning");
      }
      if (move?.words) {
        addMark(s, move.words.slot, text);
        apply(s, move.words.effect);
        if (move.words.ack) s.ack = move.words.ack;
        return route(s, move.words.effect);
      }
      addMark(s, "line", text);
      return route(s, {});
    }
    case "skip": {
      if (!s.move || isAsk(s.move) || s.move === "rest" || s.stage === "door") return prev;
      s.turn += 1;
      s.inputOpen = false;
      s.ack = { th: "ข้ามได้เสมอ", en: "Skipping is always allowed." };
      return route(s, {});
    }
    case "rest":
      s.turn += 1;
      return toRest(s);
    case "door":
      s.turn += 1;
      return toDoor(s, s.guard.level === "now" ? "now" : "human");
    case "return": {
      if (s.stage !== "door") return prev;
      s.turn += 1;
      const from = s.doorFrom;
      s.doorFrom = null;
      if (s.guard.level === "now") {
        s.guard = { level: "human", reason: s.guard.reason };
        return toRest(s);
      }
      if (!from || from.stage === "arrive" || !from.move) {
        s.stage = "arrive";
        s.move = null;
        s.stageTurns = 0;
        return s;
      }
      return show(s, from.move, from.stage);
    }
    case "trace": {
      const th = messages.th.compass.outcomes[sig.outcome];
      const en = messages.en.compass.outcomes[sig.outcome];
      if (!th || !en) return prev;
      s.turn += 1;
      s.compass = false;
      const title = oneLine(sig.title).slice(0, 80);
      addMark(s, "trace", `${title} · ${en.btn}`, {
        th: `${title} · ${th.btn}`,
        en: `${title} · ${en.btn}`,
      });
      s.ack = { th: th.copy, en: en.copy };
      if (sig.outcome === "need_human") {
        s.guard = { level: "human", reason: "human" };
        return show(s, "lane", "relate");
      }
      if (sig.outcome === "worse_for_me") return show(s, "tide", calm(s.stage));
      // An experiment proves nothing about the person. Back to the crossroads: they choose.
      s.intent = null;
      return show(s, "crossroads", "relate");
    }
    case "compass-close": {
      if (!s.compass) return prev;
      s.compass = false;
      s.turn += 1;
      s.intent = null;
      return show(s, "crossroads", "relate");
    }
    case "lantern": {
      if (s.stage === "arrive" || s.stage === "door" || isAsk(s.move)) return prev;
      s.turn += 1;
      s.inputOpen = false;
      s.compass = false;
      if (s.afterDoor) {
        s.ack = LANTERN_LATER;
        return route(s, {});
      }
      if (rough(s.tide)) {
        s.ack = LANTERN_WAIT;
        return route(s, {});
      }
      // Pressing the lantern is the person's own choice to look.
      s.intent = "lantern";
      if (!ready(s)) {
        // Unknown tide: check it once (or when a check is due), then wait without insisting.
        if (tideDue(s)) {
          s.ack = LANTERN_TIDE;
          return show(s, "tide", calm(s.stage));
        }
        s.ack = LANTERN_SHORE;
        return hold(s);
      }
      s.intent = "meaning";
      return show(s, "notice", "meaning");
    }
    case "new-visit": {
      const n = createAtlas();
      n.visit = s.visit + 1;
      n.turn = s.turn;
      // The soul's record crosses visits; today's tide, choices and mirrors start fresh.
      n.marks = s.marks;
      n.landmarks = s.landmarks;
      return n;
    }
  }
}

const NAMED: Record<Lang, Record<SitId, string>> = {
  th: {
    mind: "ใจ",
    body: "ร่างกาย",
    sleep: "การนอน",
    energy: "ความเหนื่อย",
    pain: "ความเจ็บ",
    people: "เรื่องคนรอบตัว",
    not_yet: "",
  },
  en: {
    mind: "your heart",
    body: "your body",
    sleep: "sleep",
    energy: "tiredness",
    pain: "pain",
    people: "the people around you",
    not_yet: "",
  },
};

function named(sitting: SitId[], lang: Lang): string {
  const items = sitting.filter((x) => x !== "not_yet").map((x) => NAMED[lang][x]);
  if (!items.length)
    return lang === "th" ? "สิ่งที่ยังไม่มีชื่อ" : "something that has no name yet";
  const last = items[items.length - 1];
  const head = items.slice(0, -1);
  let list = head.length
    ? lang === "th"
      ? `${head.join(" ")} และ${last}`
      : `${head.join(", ")} and ${last}`
    : last;
  if (sitting.includes("not_yet")) {
    list +=
      lang === "th" ? " และบางอย่างที่ยังไม่พร้อมบอก" : ", and something not ready to be said";
  }
  return list;
}

/** Luna's line for the current move, in one language. */
export function sayFor(move: Move, s: AtlasState, lang: Lang): string {
  const lm = litLandmark(s);
  const place = lm ? ` “${lm.name}” ` : " ";
  return move.say[lang].replace("{named}", named(s.sitting, lang)).replace("{place}", place);
}

export function currentMove(s: AtlasState): Move | null {
  return getMove(s.move);
}

const LEVELS: GuardLevel[] = ["open", "pause", "ask", "human", "now"];

/** Read a stored state defensively. Anything unexpected falls back to a fresh room. */
export function normalizeAtlas(raw: unknown): AtlasState {
  const base = createAtlas();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  if (r.v !== "atlas.v1") return base;
  const num = (x: unknown, d: number) =>
    typeof x === "number" && Number.isFinite(x) ? round(clamp01(x)) : d;
  const int = (x: unknown, d: number) =>
    typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : d;
  const marks = Array.isArray(r.marks)
    ? (r.marks as unknown[])
        .filter((m): m is Mark => {
          if (!m || typeof m !== "object") return false;
          const row = m as Mark;
          return (
            typeof row.id === "string" &&
            typeof row.kind === "string" &&
            typeof row.text === "string"
          );
        })
        .map((m) => ({ ...m, text: oneLine(m.text) }))
        .slice(-MAX_MARKS)
    : [];
  const g = (r.guard && typeof r.guard === "object" ? r.guard : {}) as Record<string, unknown>;
  const level = LEVELS.includes(g.level as GuardLevel) ? (g.level as GuardLevel) : "open";
  let move = typeof r.move === "string" && getMove(r.move) ? r.move : null;
  let stage: Stage = isStage(r.stage) ? r.stage : "arrive";
  if (!move) stage = "arrive";
  // Past readiness is not present readiness. A restored or resumed room never brings back the
  // tide or a choice to go deeper: the person names them again, now. Marks, landmarks and the
  // mirrors of what they said are kept.
  const tide: Tide = "unknown";
  let afterDoor = r.afterDoor === true;
  if (deep(stage)) {
    stage = "arrive";
    move = null;
  }
  // A room left at the danger door comes back gently: the arrival, the door one tap away, and the
  // rest of the visit keeping company only. An unanswered direct question is asked again.
  let guardLevel = level;
  if (level === "now") {
    stage = "arrive";
    move = null;
    afterDoor = true;
    guardLevel = "human";
  }
  const from =
    r.doorFrom && typeof r.doorFrom === "object" ? (r.doorFrom as Record<string, unknown>) : null;
  const landmarks: Landmark[] = Array.isArray(r.landmarks)
    ? (r.landmarks as unknown[])
        .filter((x): x is Landmark => {
          if (!x || typeof x !== "object") return false;
          const l = x as Landmark;
          return (
            typeof l.id === "string" &&
            (l.kind === "hole" || l.kind === "shadow") &&
            typeof l.name === "string" &&
            (VERDICTS as readonly string[]).includes(l.verdict)
          );
        })
        .map((l) => ({
          id: l.id,
          kind: l.kind,
          name: oneLine(l.name).slice(0, 60),
          verdict: l.verdict,
          signs: Object.fromEntries(
            Object.entries(l.signs && typeof l.signs === "object" ? l.signs : {}).filter(
              ([k, v]) => typeof k === "string" && typeof v === "string",
            ),
          ),
          turn: int(l.turn, 0),
          visit: Math.max(1, int(l.visit, 1)),
        }))
        .slice(-MAX_LANDMARKS)
    : [];
  return {
    ...base,
    turn: int(r.turn, 0),
    visit: Math.max(1, int(r.visit, 1)),
    stage,
    stageTurns: int(r.stageTurns, 0),
    sinceTide: int(r.sinceTide, 0),
    tide,
    intent: null,
    heard: num(r.heard, BASE.heard),
    clarity: num(r.clarity, BASE.clarity),
    openness: num(r.openness, BASE.openness),
    marks,
    sitting: cleanSitting(r.sitting),
    move,
    used: Array.isArray(r.used)
      ? (r.used as unknown[]).filter((x): x is string => typeof x === "string").slice(-60)
      : [],
    streak: int(r.streak, 0),
    heavier: int(r.heavier, 0),
    should: r.should === true,
    guard: {
      level: guardLevel,
      reason: guardLevel === "open" ? null : ((g.reason as GuardReason) ?? null),
    },
    afterDoor,
    doorFrom:
      from && isStage(from.stage)
        ? {
            stage: from.stage,
            move: typeof from.move === "string" && getMove(from.move) ? from.move : null,
          }
        : null,
    ack: null,
    inputOpen: false,
    compass: false,
    landmarks,
    lit: typeof r.lit === "string" && landmarks.some((l) => l.id === r.lit) ? r.lit : null,
    pendingKind: r.pendingKind === "hole" || r.pendingKind === "shadow" ? r.pendingKind : null,
  };
}

export type PartnerHint = { stage: Stage; tide: Tide; lantern?: boolean };

export function partnerHint(raw: unknown): PartnerHint | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (!isStage(r.stage) || !isTide(r.tide) || r.stage === "arrive") return null;
  // A stored room is the past. The live Partner is never told to go deeper than relate from it,
  // so the hint can only make the Partner gentler, never push it into reason or meaning.
  const stage: Stage = deep(r.stage) ? "relate" : r.stage;
  return { stage, tide: r.tide };
}

/** One line for the Healing Partner's system prompt: the live model obeys the sequence law too. */
export function partnerLine(hint: PartnerHint | null): string {
  if (!hint) return "";
  const head = `Luna Core (the Atlas room): the person named their tide as "${hint.tide}"; stage "${hint.stage}".`;
  if (hint.stage === "door") {
    return `${head} The human door was opened. Keep it short and warm, point to the lines, and do not continue reflective work.`;
  }
  if (hint.stage === "rest")
    return `${head} They chose rest. Keep it brief and do not open new topics.`;
  if (hint.tide === "high" || hint.tide === "low" || hint.stage === "regulate") {
    return `${head} This turn: attunement and grounding only (axes 1 and 4). Do not analyse thoughts, beliefs or meaning yet.`;
  }
  if (hint.lantern) {
    return `${head} They are holding a lantern to a hole or a shadow they named. Help them see what it does for them, without filling, fixing or dissolving it. The verdict is theirs: a shelter, a hole to close slowly, shade, a shadow to step out of, or not yet.`;
  }
  if (hint.stage === "reason") {
    return `${head} This turn: at most one thought move (axis 2): separate what happened from what the mind guessed, or defusion. Never dispute the thought.`;
  }
  if (hint.stage === "meaning") {
    return `${head} This turn: values or story (axis 5), only if they lead. No forced bright side.`;
  }
  return `${head} This turn: listen, reflect and validate (axes 1 and 3). At most one gentle question. Never ask for trauma details.`;
}
