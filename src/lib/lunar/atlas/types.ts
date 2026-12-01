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
export type GuardReason = "self" | "body" | "unsafe" | "ask" | "loop" | "human" | "asked";

/** Where a move lives in the room. Every move belongs to one object. */
export type Focus = "window" | "lamp" | "desk" | "wall" | "seam" | "cushion" | "door" | "plant";

export type MarkKind =
  "feeling" | "knot" | "fact" | "guess" | "line" | "part" | "value" | "chapter" | "light" | "trace";

/** A soul mark: the person's own words, kept on this device as a star on the wall. */
export type Mark = { id: string; kind: MarkKind; text: string; bi?: Bi; turn: number };

export type Effect = {
  heard?: number;
  clarity?: number;
  openness?: number;
  tide?: Tide;
  then?: string;
  next?: Stage;
  flag?: "should" | "heavier";
  guard?: "now" | "open";
  still?: boolean;
  streak?: number;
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
};

export type Words = { slot: MarkKind; prompt: Bi; placeholder: Bi; effect: Effect; ack?: Bi };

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
  tide: Tide;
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
  | { kind: "new-visit" };
