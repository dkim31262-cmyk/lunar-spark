// Lunar Mind Atlas · Luna Core types.
// Four layers (heart, mind, soul, spirit) held by one core. The core answers with a
// change in the room, never with a score. Nothing here is clinical.
import type { Outcome } from "../core.ts";
import type { SitId } from "../canon.ts";

export type Lang = "th" | "en";
export type Bi = { th: string; en: string };

export const LAYERS = ["heart", "mind", "soul", "spirit"] as const;
export type Layer = (typeof LAYERS)[number];

/** The six axes of the Healing Partner knowledge base. */
export type AxisId = 1 | 2 | 3 | 4 | 5 | 6;

/** Window of tolerance in plain words: the person names it, Luna never infers it. */
export const TIDES = ["high", "shore", "low", "unknown"] as const;
export type Tide = (typeof TIDES)[number];

/** Sequence law: regulate before relate, relate before reason, reason before meaning. */
export const STAGES = [
  "arrive",
  "regulate",
  "relate",
  "reason",
  "meaning",
  "rest",
  "door",
] as const;
export type Stage = (typeof STAGES)[number];
export const PATH = ["regulate", "relate", "reason", "meaning"] as const satisfies readonly Stage[];

export type GuardLevel = "open" | "pause" | "ask" | "human" | "now";
/**
 * Why the guard moved. ask = a direct question about self-harm; ask-body / ask-safe = a direct
 * question about breathing or chest pain, or about someone hurting the person; other = the words
 * were about someone else at risk.
 */
export type GuardReason =
  | "self"
  | "body"
  | "unsafe"
  | "ask"
  | "ask-body"
  | "ask-safe"
  | "other"
  | "loop"
  | "human"
  | "asked";

/**
 * A deeper layer the person chose to explore: reason (untangle a thought), meaning (what
 * matters), or lantern (look at a hole or a shadow, inside meaning). Readiness is the tide.
 */
export type Intent = "reason" | "meaning" | "lantern";

/** Where a move lives in the room. Every move belongs to one object. */
export type Focus =
  "window" | "lamp" | "desk" | "wall" | "seam" | "cushion" | "door" | "plant" | "lantern";

export type MarkKind =
  "feeling" | "knot" | "fact" | "guess" | "line" | "part" | "value" | "chapter" | "light" | "trace";

/** A soul mark: the person's own words, kept on this device as a star on the wall. */
export type Mark = { id: string; kind: MarkKind; text: string; bi?: Bi; turn: number };

/**
 * The Lantern. A hole or a shadow the person named. Luna holds a lantern to it and asks what
 * it does for them; only the person says what it is. Luna never fills, closes, dissolves or
 * deletes one: a hole can be a shelter, a shadow can give shade.
 */
export type LandmarkKind = "hole" | "shadow";
export const VERDICTS = ["unlit", "unknown", "shelter", "close", "shade", "step-out"] as const;
export type Verdict = (typeof VERDICTS)[number];
export type Landmark = {
  id: string;
  kind: LandmarkKind;
  name: string;
  verdict: Verdict;
  /** The person's answers under the lantern, by question (move id → reply id). */
  signs: Record<string, string>;
  turn: number;
  visit: number;
};

export type Effect = {
  /**
   * heard, clarity and openness move only on a reply marked `report`: the person's own words
   * about their experience, up or down. Nothing else moves them: not silence, a refusal, a
   * correction, a skip, rest, or the number of answers.
   */
  heard?: number;
  clarity?: number;
  openness?: number;
  /** The person's choice of where to go: stay with company, untangle (reason) or meaning. */
  choose?: "stay" | "reason" | "meaning";
  tide?: Tide;
  then?: string;
  next?: Stage;
  flag?: "should" | "heavier";
  guard?: "now" | "open";
  /** Why the door opens when guard is "now". */
  why?: GuardReason;
  still?: boolean;
  streak?: number;
  /** Start naming a hole or a shadow. */
  landmark?: LandmarkKind;
  /** Light again one named before. */
  revisit?: boolean;
  /** Keep this reply as the lit landmark's answer to the current question. */
  sign?: boolean;
  /** The person's own verdict on the lit landmark. */
  verdict?: Exclude<Verdict, "unlit">;
};

export type Reply = {
  id: string;
  label: Bi;
  effect: Effect;
  /** Opens the one-line input of this move instead of answering. */
  input?: boolean;
  /** Keeps the label itself as a soul mark. */
  mark?: MarkKind;
  action?: "compass" | "door" | "rest";
  ack?: Bi;
  /** Offered only when this holds. */
  when?: (s: AtlasState) => boolean;
  /** The person reports their own experience; only such replies move heard, clarity, openness. */
  report?: boolean;
};

export type Words = {
  slot: MarkKind;
  prompt: Bi;
  placeholder: Bi;
  effect: Effect;
  ack?: Bi;
  /** The line names a hole or a shadow instead of becoming a star. */
  creates?: "landmark";
};

export type Move = {
  id: string;
  axis: AxisId;
  layer: Layer | "guard";
  stage: Stage;
  focus: Focus;
  priority: number;
  name: Bi;
  say: Bi;
  replies: Reply[];
  words?: Words;
  /** What this move must never do. */
  never: Bi;
  /** The tradition or evidence the move borrows from. */
  basis: string;
  /** Safe to offer whatever the tide (presence, rest, the door). */
  anyTide?: boolean;
  /** Eligible for automatic choice. A move without it is always eligible. */
  auto?: (s: AtlasState) => boolean;
};

export type AtlasState = {
  v: "atlas.v1";
  turn: number;
  visit: number;
  stage: Stage;
  stageTurns: number;
  sinceTide: number;
  /** Readiness: the tide the person named in this visit. Never carried over from a past visit. */
  tide: Tide;
  /** Intention: the deeper layer the person chose. Reason and meaning need it and a shore. */
  intent: Intent | null;
  /** Mirrors of what the person reported; never a score, never a condition to move on. */
  heard: number;
  clarity: number;
  openness: number;
  marks: Mark[];
  sitting: SitId[];
  move: string | null;
  used: string[];
  streak: number;
  heavier: number;
  should: boolean;
  guard: { level: GuardLevel; reason: GuardReason | null };
  /** After the door opened for danger, this visit only steadies and keeps company. */
  afterDoor: boolean;
  doorFrom: { stage: Stage; move: string | null } | null;
  ack: Bi | null;
  inputOpen: boolean;
  compass: boolean;
  /** Holes and shadows the person named. Kept across visits; never removed by Luna. */
  landmarks: Landmark[];
  /** The landmark under the lantern now. */
  lit: string | null;
  pendingKind: LandmarkKind | null;
};

export type Signal =
  | { kind: "arrive"; sitting: SitId[]; tide: Tide }
  | { kind: "reply"; reply: string }
  | { kind: "words"; text: string }
  | { kind: "skip" }
  | { kind: "rest" }
  | { kind: "door" }
  | { kind: "return" }
  | { kind: "trace"; outcome: Outcome; title: string }
  | { kind: "compass-close" }
  | { kind: "lantern" }
  | { kind: "new-visit" };
