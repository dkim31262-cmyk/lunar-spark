// Lunar Mind Atlas · clinical review checklist, generated from the source so it cannot drift.
// Regenerate:
//   node --experimental-strip-types -e 'import("./src/lib/lunar/atlas/review.ts").then((m) => process.stdout.write(m.clinicalReviewSheet()))' > ATLAS_CLINICAL_REVIEW.md
import { messages } from "../i18n.ts";
import { CORE_LINES } from "./core.ts";
import { ASK, NOW_BODY, NOW_SELF, NOW_UNSAFE, doorNote } from "./guard.ts";
import { AXES_INFO, MOVES } from "./moves.ts";
import type { Bi, Move, Reply } from "./types.ts";

const both = (b: Bi) => `${b.th}  \n  _${b.en}_`;

function does(r: Reply): string {
  const e = r.effect;
  const out: string[] = [];
  for (const k of ["heard", "clarity", "openness"] as const) {
    const d = e[k];
    if (d !== undefined) out.push(`the person's own report: ${k} ${d > 0 ? "+" : ""}${d}`);
  }
  if (e.choose)
    out.push(e.choose === "stay" ? "chooses to stay with company" : `chooses ${e.choose}`);
  if (e.tide) out.push(`tide named: ${e.tide}`);
  if (e.guard === "now") out.push(`opens the human door now (${e.why ?? "self"})`);
  if (e.guard === "open") out.push("closes the direct question");
  if (e.flag) out.push(`notes: ${e.flag}`);
  if (e.landmark) out.push(`begins naming a ${e.landmark}`);
  if (e.sign) out.push("kept as the place's answer");
  if (e.verdict) out.push(`the person's verdict: ${e.verdict}`);
  if (e.revisit) out.push("lights a place named before");
  if (e.then) out.push(`next move: ${e.then}`);
  if (e.next) out.push(`goes to: ${e.next}`);
  if (r.action) out.push(`action: ${r.action}`);
  if (r.input) out.push("opens a one-line input");
  if (r.mark) out.push(`kept as a ${r.mark} mark`);
  return out.join(" · ") || "no effect";
}

function moveSection(m: Move, n: number): string {
  const axis = AXES_INFO.find((a) => a.id === m.axis);
  const rows = m.replies
    .map(
      (r) =>
        `  - **${r.label.th}** / ${r.label.en} — ${does(r)}${r.ack ? `  \n    Luna: ${r.ack.th} / _${r.ack.en}_` : ""}`,
    )
    .join("\n");
  const words = m.words
    ? `\n- Written words: ${m.words.prompt.th} / _${m.words.prompt.en}_ — ${m.words.creates ? "names a hole or a shadow" : `kept as a ${m.words.slot} mark`}${m.words.effect.then ? ` · next move: ${m.words.effect.then}` : ""}`
    : "";
  return `### ${n}. \`${m.id}\` · axis ${m.axis}${axis ? ` (${axis.name.en})` : ""} · ${m.layer} · ${m.stage}

- Luna says: ${both(m.say)}
- Replies:
${rows}${words}
- Never: ${both(m.never)}
- Basis: ${m.basis}
- Review: [ ] acceptable  [ ] change wording  [ ] remove · notes: ________
`;
}

const PATTERNS: [string, RegExp][] = [
  ["now · self-harm", NOW_SELF],
  ["now · someone hurting the person", NOW_UNSAFE],
  ["now · the body", NOW_BODY],
  ["ask · one direct question", ASK],
];

export function clinicalReviewSheet(): string {
  const lines = messages.th.human.lines
    .map((l, i) => `- ${l.title}: ${l.body} / _${messages.en.human.lines[i].body}_`)
    .join("\n");
  const notes = (["self", "body", "unsafe", "other"] as const)
    .map((r) => {
      const b = doorNote(r);
      return b ? `- ${r}: ${b.th} / _${b.en}_` : "";
    })
    .filter(Boolean)
    .join("\n");
  const core = Object.entries(CORE_LINES)
    .map(([k, b]) => `- \`${k}\`: ${b.th} / _${b.en}_`)
    .join("\n");
  const patterns = PATTERNS.map(
    ([label, re]) => `**${label}**\n\n\`\`\`\n${re.source}\n\`\`\``,
  ).join("\n\n");
  return `# Lunar Mind Atlas · Clinical review checklist

รายการตรวจสำหรับผู้เชี่ยวชาญด้านสุขภาพจิต · generated from \`src/lib/lunar/atlas\`; do not edit by hand (see \`review.ts\`).

**Status: NOT REVIEWED.** Lunar Mind Atlas is not a clinic and not a treatment. Support is not treatment. The human door stays human. Nothing here has been checked by a licensed professional yet. Public deployment waits for this review (LAUNCH.md).

## How to review · วิธีตรวจ

For every item, tick one box and add a note: acceptable, change the wording, or remove. Check the Thai and the English separately. Look for: anything that diagnoses, scores, promises, assumes what the person did not say, pushes the person forward, or delays the human door.

## A. The human door and the guard · ประตูคนจริงและผู้เฝ้าประตู

Lines shown at the door (Thailand):

${lines}

Notes shown with the door:

${notes}

How words are read (axis 6). A pattern is a floor, never a ceiling: a negation, someone else's story, a clear figure of speech or a second meaning can soften "now" into one direct question, never into silence. Words about someone else at risk open the door for them. Tiredness, stress and boredom ("เหนื่อยจนอยากตาย") stay "now".

${patterns}

Questions for the reviewer:

- [ ] Is a direct question (\`ask\`) the right response to "ไม่อยากอยู่แล้ว", "หมดหวัง" and "hopeless", rather than opening the door at once?
- [ ] Is "not sure" → open the door at once right for the body and safety questions?
- [ ] The Healing Partner shows its fixed crisis text (no AI reply) for every \`now\`, \`ask\` and \`other\` case. Is that right, or should \`ask\` cases get the same direct question as the Atlas?
- [ ] Are there common Thai or English phrases that should be added or removed?
- [ ] Pattern-based reading is not a risk assessment. Is the wording on the page clear enough about that?

## B. How the room moves · กติกาการเคลื่อนของห้อง

- Readiness: reason and meaning open only on a tide the person named as "shore" in this visit, never on an unknown, high or low tide, and never after a danger door. A restored room never brings back a past tide.
- Intention: reason and meaning also need the person's own choice (the crossroads, "I'd like to untangle it", or the lantern). Nothing moves on by itself.
- Mirrors: heard, clarity and openness move only when the person reports their own experience ("Yes, that's it", "A little lighter", "Still muddled", "Not ready for this yet"). Silence, refusal, correction, skip and rest move nothing. The number of answers is never evidence of change.
- Rest, skip and the human door are always available.

- [ ] Does any of this risk feeling like a test, a score or a programme to complete?

## C. Luna's own lines · คำพูดของ Luna นอกท่า

${core}

## D. Every move · ทุกท่า (${MOVES.length})

${MOVES.map((m, i) => moveSection(m, i + 1)).join("\n")}
## E. Sign-off · ลงชื่อผู้ตรวจ

| Reviewer | Licence / role | Date | Decision |
| :-- | :-- | :-- | :-- |
|  |  |  | [ ] approve  [ ] approve with changes  [ ] not approved |

Moon (Dr. BlueGray, นพ. นครินทร์ คงเจาะ, ว.66343) makes the final decision.
`;
}
