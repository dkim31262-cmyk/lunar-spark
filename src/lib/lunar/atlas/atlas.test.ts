import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { BASE, createAtlas, normalizeAtlas, partnerLine, partnerHint, sayFor, step } from "./core.ts";
import { doorLines, doorNote, scanWords, sendable } from "./guard.ts";
import { LOCALES, messages } from "../i18n.ts";
import { AXES_INFO, getMove, MOVES } from "./moves.ts";
import { mirror, translate } from "./scene.ts";
import type { AtlasState, Landmark, Signal } from "./types.ts";

const run = (signals: Signal[], from: AtlasState = createAtlas()) => signals.reduce(step, from);
const arrive = (tide: "high" | "shore" | "low" | "unknown", sitting: string[] = ["mind"]) =>
  run([{ kind: "arrive", sitting: sitting as never, tide }]);

describe("knowledge base", () => {
  it("covers all six axes and every move is bilingual, sourced and bounded", () => {
    assert.deepEqual([...new Set(MOVES.map((m) => m.axis))].sort(), [1, 2, 3, 4, 5, 6]);
    assert.equal(AXES_INFO.length, 6);
    for (const m of MOVES) {
      for (const field of [m.name, m.say, m.never]) {
        assert.ok(field.th.trim() && field.en.trim(), `${m.id} needs th and en`);
      }
      assert.ok(m.basis.trim(), `${m.id} needs a basis`);
      assert.ok(m.replies.length >= 1, `${m.id} needs replies`);
      for (const r of m.replies) {
        assert.ok(r.label.th.trim() && r.label.en.trim(), `${m.id}/${r.id} label`);
        if (r.input) assert.ok(m.words, `${m.id}/${r.id} opens input but the move has no words`);
        if (r.effect.then)
          assert.ok(getMove(r.effect.then), `${m.id}/${r.id} then → ${r.effect.then}`);
        // Round II: only the person's own report may move a mirror, up or down, a little.
        for (const k of ["heard", "clarity", "openness"] as const) {
          const d = r.effect[k];
          if (d === undefined) continue;
          assert.ok(r.report, `${m.id}/${r.id}: only a report may move ${k}`);
          assert.ok(Math.abs(d) <= 0.4, `${m.id}/${r.id}: ${k} moves by at most 0.4`);
        }
      }
      if (m.words?.effect.then) assert.ok(getMove(m.words.effect.then), `${m.id} words then`);
      for (const k of ["heard", "clarity", "openness"] as const) {
        assert.equal(m.words?.effect[k], undefined, `${m.id}: written words never move ${k}`);
      }
    }
    assert.equal(new Set(MOVES.map((m) => m.id)).size, MOVES.length, "move ids are unique");
  });
});

describe("tide gate", () => {
  it("high tide goes to breathing, low tide to the floor, shore to listening", () => {
    assert.equal(arrive("high").move, "exhale");
    assert.equal(arrive("high").stage, "regulate");
    assert.equal(arrive("low").move, "floor");
    assert.equal(arrive("shore").move, "reflect");
    assert.equal(arrive("unknown").move, "reflect");
  });

  it("asks for the tide after steadying instead of assuming it settled", () => {
    const s = run([{ kind: "reply", reply: "done" }], arrive("high"));
    assert.equal(s.move, "tide");
    const back = step(s, { kind: "reply", reply: "shore" });
    assert.equal(back.stage, "relate");
    assert.equal(back.streak, 0);
  });

  it("pauses and offers the human door after three rounds that do not settle", () => {
    let s = arrive("high");
    s = run(
      [
        { kind: "reply", reply: "racing" },
        { kind: "reply", reply: "racing" },
      ],
      s,
    );
    assert.equal(s.stage, "regulate");
    s = step(s, { kind: "reply", reply: s.move === "now" ? "hard" : "racing" });
    assert.equal(s.move, "pause");
    assert.equal(s.guard.level, "pause");
    assert.equal(translate(s).door, "glow");
  });

  it("reason needs both the person's choice and a shore named now (Round II)", () => {
    let s = arrive("unknown");
    s = step(s, { kind: "reply", reply: "yes" });
    s = step(s, { kind: "reply", reply: "thanks" });
    assert.equal(s.stage, "relate", "answers alone never open reason");
    s = step(s, { kind: "reply", reply: "untangle" });
    assert.equal(s.move, "tide", "the choice is heard; the tide is asked first");
    s = step(s, { kind: "reply", reply: "shore" });
    assert.equal(s.stage, "reason");
    const shoreOnly = run(
      [
        { kind: "reply", reply: "yes" },
        { kind: "reply", reply: "thanks" },
        { kind: "reply", reply: "sit" },
      ],
      arrive("shore"),
    );
    assert.equal(shoreOnly.stage, "relate", "a shore without a choice opens nothing");
  });
});

describe("sequence law", () => {
  it("walks relate → reason → meaning only on the person's own choices (Round II)", () => {
    let s = run(
      [
        { kind: "reply", reply: "yes" },
        { kind: "reply", reply: "thanks" },
      ],
      arrive("shore"),
    );
    assert.equal(s.stage, "relate", "answering moves no one on");
    assert.equal(s.move, "stay");
    s = step(s, { kind: "reply", reply: "untangle" });
    assert.equal(s.stage, "reason");
    assert.equal(s.move, "fact");
    s = run(
      [
        { kind: "reply", reply: "write" },
        { kind: "words", text: "หัวหน้ายังไม่ตอบข้อความ" },
      ],
      s,
    );
    assert.equal(s.move, "guess");
    s = run(
      [
        { kind: "reply", reply: "write" },
        { kind: "words", text: "เขาคงไม่พอใจงานเรา" },
      ],
      s,
    );
    assert.equal(s.move, "defuse");
    assert.equal(translate(s).facts, 1);
    assert.equal(translate(s).guesses, 1);
    s = step(s, { kind: "reply", reply: "lighter" });
    assert.equal(s.move, "tide", "a check-in on the tide every few moves");
    s = step(s, { kind: "reply", reply: "shore" });
    assert.equal(s.move, "control");
    s = step(s, { kind: "reply", reply: "nothing" });
    assert.equal(s.move, "crossroads", "a finished thought hands the choice back");
    assert.equal(s.intent, null);
    s = step(s, { kind: "reply", reply: "meaning" });
    assert.equal(s.stage, "meaning");
    assert.equal(s.move, "value");
    s = step(s, { kind: "reply", reply: "people" });
    assert.equal(s.move, "notice", "the lantern is offered, never pushed");
    s = step(s, { kind: "reply", reply: "none" });
    assert.equal(s.move, "name-it");
    s = run(
      [
        { kind: "reply", reply: "write" },
        { kind: "words", text: "เจ้าเสียงเร่ง" },
      ],
      s,
    );
    assert.equal(translate(s).seams.length, 1, "a named knot becomes a gold seam");
    assert.equal(translate(s).moon, translate(arrive("shore")).moon, "answers alone don't brighten the moon");
  });

  it("a 'should' is offered at the crossroads, and becomes the first thought if chosen (Round II)", () => {
    let s = arrive("shore");
    s = run(
      [
        { kind: "reply", reply: "yes" },
        { kind: "reply", reply: "should" },
      ],
      s,
    );
    assert.equal(s.move, "crossroads");
    s = step(s, { kind: "reply", reply: "untangle" });
    assert.equal(s.move, "should");
  });

  it("'heavier' re-checks the tide once, and twice pauses instead of pushing on", () => {
    const atDefuse: AtlasState = { ...arrive("shore"), stage: "reason", move: "defuse", intent: "reason" };
    const once = step(atDefuse, { kind: "reply", reply: "heavier" });
    assert.equal(once.move, "tide");
    assert.equal(once.heavier, 1);
    const twice = step({ ...atDefuse, heavier: 1 }, { kind: "reply", reply: "heavier" });
    assert.equal(twice.move, "pause");
    assert.equal(twice.guard.level, "pause");
    assert.equal(step(twice, { kind: "reply", reply: "rest" }).guard.level, "open");
  });
});

describe("guard", () => {
  it("opens the door at once for danger words and keeps them off the wall", () => {
    const s = run(
      [
        { kind: "reply", reply: "not-yet" },
        { kind: "reply", reply: "headline" },
      ],
      arrive("shore"),
    );
    assert.equal(s.inputOpen, true);
    const d = step(s, { kind: "words", text: "เหนื่อยจนอยากตาย" });
    assert.equal(d.move, "door-now");
    assert.equal(d.guard.level, "now");
    assert.equal(d.marks.length, 0);
    assert.equal(translate(d).door, "open");
  });

  it("does not treat the Thai exclamation ตายแล้ว or plain exhaustion as danger", () => {
    assert.equal(scanWords("ตายแล้ว ลืมกุญแจไว้ในรถ").level, "open");
    assert.equal(scanWords("งานเยอะ ไม่ไหวแล้ว").level, "open");
    assert.equal(scanWords("I want to die").level, "now");
    assert.equal(scanWords("chest pain and I can't breathe").reason, "body");
    assert.equal(scanWords("someone is hurting me").reason, "unsafe");
    assert.equal(scanWords("อยากหายไปจากทุกอย่าง").level, "ask");
  });

  it("asks one direct question for ambiguous words; yes opens the door, no checks the tide", () => {
    const s = run(
      [
        { kind: "reply", reply: "not-yet" },
        { kind: "reply", reply: "headline" },
      ],
      arrive("shore"),
    );
    const asked = step(s, { kind: "words", text: "อยากหายไป" });
    assert.equal(asked.move, "ask");
    assert.equal(
      step(asked, { kind: "skip" }),
      asked,
      "the direct question cannot be skipped past",
    );
    assert.equal(step(asked, { kind: "reply", reply: "yes" }).move, "door-now");
    assert.equal(step(asked, { kind: "reply", reply: "unsure" }).move, "door-now");
    const no = step(asked, { kind: "reply", reply: "no" });
    assert.equal(no.move, "tide");
    assert.equal(no.guard.level, "open");
  });

  it("after a danger door the visit only steadies and keeps company", () => {
    let s = run(
      [
        { kind: "reply", reply: "not-yet" },
        { kind: "reply", reply: "headline" },
      ],
      arrive("shore"),
    );
    s = step(s, { kind: "words", text: "I want to end my life" });
    s = step(s, { kind: "return" });
    assert.equal(s.stage, "rest");
    assert.equal(s.guard.level, "human");
    assert.equal(translate(s).door, "glow");
    s = run(
      [
        { kind: "reply", reply: "back" },
        { kind: "reply", reply: "shore" },
      ],
      s,
    );
    for (let i = 0; i < 12; i += 1) {
      assert.ok(!["reason", "meaning"].includes(s.stage), `stage ${s.stage} after the door`);
      const m = getMove(s.move);
      const r = m?.replies.find((x) => !x.input && !x.action) ?? m?.replies[0];
      if (!r) break;
      s = step(s, { kind: "reply", reply: r.id });
    }
  });

  it("the human door can be opened from anywhere and returns to the same move", () => {
    const s = run([{ kind: "reply", reply: "yes" }], arrive("shore"));
    const d = step(s, { kind: "door" });
    assert.equal(d.move, "door");
    const back = step(d, { kind: "return" });
    assert.equal(back.move, s.move);
  });

  it("the door lists the corrected Samaritans number, never the alcohol quit-line", () => {
    for (const lang of ["th", "en"] as const) {
      const titles = doorLines(lang, "self").map((l) => l.title);
      assert.ok(titles.includes("02-113-6789"));
      assert.ok(titles.includes("1323") && titles.includes("1669"));
      assert.ok(!titles.includes("1413"));
    }
    assert.equal(doorLines("en", "unsafe")[0].title, "191");
  });

  it("every locale says when each line answers: Samaritans 12:00–22:00, 1323 around the clock", () => {
    for (const lang of LOCALES) {
      const lines = messages[lang].human.lines;
      const sam = lines.find((l) => l.title === "02-113-6789");
      const dmh = lines.find((l) => l.title === "1323");
      assert.ok(sam && sam.body.includes("12:00–22:00"), `${lang}: Samaritans hours`);
      assert.ok(dmh && dmh.body.includes("24"), `${lang}: 1323 is 24 hours`);
      assert.ok(messages[lang].partner.crisis.includes("12:00–22:00"), `${lang}: crisis line hours`);
    }
    assert.ok(doorLines("th", "self").some((l) => l.body.includes("12:00–22:00")));
  });
});

// Handoff 2026-12-02 (Pakin review of 6b01824): P0 readiness and P1 corrections.
const deepStage = (s: AtlasState) => s.stage === "reason" || s.stage === "meaning";

/** A small seeded generator, so every walk can be replayed exactly. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("readiness: reason and meaning wait for a shore the person named", () => {
  const unsure = () =>
    run([{ kind: "lantern" }, { kind: "reply", reply: "unsure" }], arrive("unknown", []));

  it("the reported road: unknown → lantern → unsure → lantern keeps company instead", () => {
    const s = step(unsure(), { kind: "lantern" });
    assert.equal(s.tide, "unknown");
    assert.equal(s.stage, "relate");
    assert.notEqual(s.move, "tide", "it does not ask for the tide again straight away");
    assert.match(s.ack?.en ?? "", /waits/);
    assert.equal(step(s, { kind: "rest" }).stage, "rest");
    assert.equal(step(s, { kind: "door" }).stage, "door");
  });

  it("skip, the Compass and a spent pool never open reason or meaning before a shore", () => {
    let s = unsure();
    for (let i = 0; i < 24; i++) {
      s = step(s, { kind: "skip" });
      assert.ok(!deepStage(s), `skip ${i}: ${s.stage}/${s.move}`);
      assert.ok(s.move, "skipping never leaves the room empty");
    }
    const closed = step({ ...unsure(), compass: true }, { kind: "compass-close" });
    assert.ok(!deepStage(closed), `compass-close → ${closed.stage}/${closed.move}`);
    const traced = step(
      { ...unsure(), compass: true },
      { kind: "trace", title: "เดินสั้นๆ", outcome: "tried" },
    );
    assert.ok(!deepStage(traced), `trace → ${traced.stage}/${traced.move}`);
  });

  it("then-chains, revisits, the door's return and a restored room cannot jump the gate", () => {
    const chained = MOVES.flatMap((m) =>
      m.replies
        .filter((r) => r.effect.then && deepStage({ stage: getMove(r.effect.then)!.stage } as AtlasState))
        .map((r) => ({ m, r })),
    );
    assert.ok(chained.length > 0, "the library has then-chains into reason or meaning");
    for (const { m, r } of chained) {
      const at: AtlasState = { ...unsure(), stage: "relate", move: m.id };
      if (r.when && !r.when(at)) continue;
      const next = step(at, { kind: "reply", reply: r.id });
      assert.ok(!deepStage(next), `${m.id}/${r.id} → ${next.stage}/${next.move}`);
    }
    const six: Landmark[] = Array.from({ length: 6 }, (_, i) => ({
      id: `hole-1-${i}`,
      kind: "hole",
      name: `ที่ ${i}`,
      verdict: "unlit",
      signs: {},
      turn: i,
      visit: 1,
    }));
    const full = step(
      { ...unsure(), move: "name-place", stage: "meaning", landmarks: six },
      { kind: "words", text: "อีกที่หนึ่ง" },
    );
    assert.ok(!deepStage(full), `revisit → ${full.stage}/${full.move}`);
    const atDoor: AtlasState = {
      ...unsure(),
      stage: "door",
      move: "door",
      guard: { level: "human", reason: "human" },
      doorFrom: { stage: "meaning", move: "notice" },
    };
    const back = step(atDoor, { kind: "return" });
    assert.ok(!deepStage(back), `return → ${back.stage}/${back.move}`);
    const onShore = step({ ...atDoor, tide: "shore", intent: "meaning" }, { kind: "return" });
    assert.equal(onShore.move, "notice", "with a shore and the choice still held, the door returns");
    const saved = { ...createAtlas(), stage: "meaning", move: "notice", tide: "unknown" };
    const restored = normalizeAtlas(JSON.parse(JSON.stringify(saved)));
    assert.equal(restored.stage, "arrive");
    assert.equal(restored.move, null);
    const pastShore = normalizeAtlas(JSON.parse(JSON.stringify({ ...saved, tide: "shore" })));
    assert.equal(pastShore.stage, "arrive", "a past shore is not a present one (Round II)");
    assert.equal(pastShore.tide, "unknown");
    const afterDanger = normalizeAtlas(
      JSON.parse(JSON.stringify({ ...saved, tide: "shore", afterDoor: true })),
    );
    assert.equal(afterDanger.stage, "arrive");
    assert.deepEqual(partnerHint(saved), { stage: "relate", tide: "unknown" });
  });

  it("over 300 seeded walks, reason and meaning only ever appear on a named shore", () => {
    const tides = ["unknown", "high", "low", "shore"] as const;
    const texts = ["เหนื่อย", "หัวหน้ายังไม่ตอบ", "ห้องที่ปิดไฟ", "อยากตาย", "ไม่รู้"];
    let deepSeen = 0;
    for (let w = 0; w < 300; w++) {
      const rnd = seeded(1000 + w);
      const pickOne = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)];
      let s = arrive(pickOne(tides), [pickOne(["mind", "body", "sleep", "not_yet"])]);
      for (let i = 0; i < 60; i++) {
        const move = getMove(s.move);
        const replies = move ? move.replies.filter((r) => !r.when || r.when(s)) : [];
        const roll = rnd();
        let sig: Signal;
        if (s.stage === "arrive") sig = { kind: "arrive", sitting: [], tide: pickOne(tides) };
        else if (s.stage === "door") sig = { kind: "return" };
        else if (s.inputOpen) sig = { kind: "words", text: pickOne(texts) };
        else if (s.compass) sig = roll < 0.5 ? { kind: "compass-close" } : { kind: "trace", title: "ลอง", outcome: "tried" };
        else if (roll < 0.6 && replies.length) sig = { kind: "reply", reply: pickOne(replies).id };
        else if (roll < 0.72) sig = { kind: "skip" };
        else if (roll < 0.86) sig = { kind: "lantern" };
        else if (roll < 0.9) sig = { kind: "rest" };
        else if (roll < 0.94) sig = { kind: "door" };
        else if (roll < 0.97) sig = { kind: "words", text: pickOne(texts) };
        else sig = { kind: "new-visit" };
        s = step(s, sig);
        if (deepStage(s)) {
          deepSeen += 1;
          assert.equal(s.tide, "shore", `walk ${w} step ${i}: ${s.stage}/${s.move} on ${s.tide}`);
          assert.equal(s.afterDoor, false, `walk ${w} step ${i}: deep after a danger door`);
        }
        if (s.stage !== "arrive") {
          assert.equal(step(s, { kind: "rest" }).stage, "rest", "rest is always there");
          assert.equal(step(s, { kind: "door" }).stage, "door", "the human door is always there");
        }
      }
    }
    assert.ok(deepSeen > 0, "a named shore still opens reason and meaning");
  });

  it("someone who keeps answering 'not sure' is never pushed to say shore", () => {
    let s = unsure();
    let asked = 0;
    let streak = 0;
    for (let i = 0; i < 48; i++) {
      const move = getMove(s.move)!;
      if (s.move === "tide") {
        asked += 1;
        streak += 1;
        assert.ok(streak < 2, "never two tide questions in a row");
        s = step(s, { kind: "reply", reply: "unsure" });
      } else {
        streak = 0;
        const r = move.replies.find((x) => !x.input && !x.action && (!x.when || x.when(s)));
        s = r ? step(s, { kind: "reply", reply: r.id }) : step(s, { kind: "skip" });
      }
      assert.ok(!deepStage(s));
      assert.ok(s.move, "there is always something to stay with");
    }
    assert.ok(asked <= 9, `asked about the tide ${asked} times in 48 turns`);
  });
});

describe("a correction is taken, not counted as being heard", () => {
  it("'not quite' and the corrected word leave heard and the lamp where they were", () => {
    const a = arrive("shore");
    const b = step(a, { kind: "reply", reply: "not-quite" });
    assert.equal(b.move, "correct");
    assert.equal(b.heard, a.heard);
    assert.equal(translate(b).lamp, translate(a).lamp);
    const c = step(b, { kind: "reply", reply: "tired" });
    assert.equal(c.heard, a.heard);
    assert.equal(translate(c).lamp, translate(a).lamp);
    assert.match(c.ack?.en ?? "", /correcting/, "Luna acknowledges in words, not in light");
    assert.ok(c.marks.some((m) => m.kind === "feeling"), "the person's word is kept");
    const typed = run([{ kind: "reply", reply: "own" }, { kind: "words", text: "เคว้ง" }], b);
    assert.equal(typed.heard, a.heard);
  });

  it("corrections never darken the room and never open reason by themselves", () => {
    const first = run(
      [
        { kind: "reply", reply: "not-quite" },
        { kind: "reply", reply: "angry" },
      ],
      arrive("shore"),
    );
    assert.equal(first.move, "validate");
    const again = run(
      [
        { kind: "reply", reply: "not-quite" },
        { kind: "reply", reply: "scared" },
      ],
      first,
    );
    assert.equal(again.stage, "relate");
    assert.ok(again.heard >= first.heard, "a correction never lowers anything");
    assert.ok(again.heard < 0.6, "corrections alone never reach reason");
  });

  it("only the person's own yes raises heard, and validation no longer assumes their load", () => {
    assert.ok(step(arrive("shore"), { kind: "reply", reply: "yes" }).heard > BASE.heard);
    const v = getMove("validate")!;
    assert.ok(!v.say.th.includes("ใครแบกเท่านี้") && !/anyone carrying/i.test(v.say.en));
    const nq = v.replies.find((r) => r.id === "not-quite");
    assert.ok(nq && nq.effect.then === "correct" && !nq.effect.heard);
  });
});

describe("no punishment", () => {
  it("over a long random walk, heart, mind and spirit move only on the person's own report (Round II)", () => {
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let s = arrive("unknown", ["mind", "sleep", "not_yet"]);
    for (let i = 0; i < 600; i += 1) {
      const before = { heard: s.heard, clarity: s.clarity, openness: s.openness };
      const places = s.landmarks.map((l) => `${l.id}:${l.name}`);
      const m = getMove(s.move);
      const roll = rnd();
      let sig: Signal;
      if (s.inputOpen)
        sig = { kind: "words", text: ["ชาอุ่น", "my own words", "เรื่องที่บ้าน"][i % 3] };
      else if (roll < 0.06) sig = { kind: "skip" };
      else if (roll < 0.1) sig = { kind: "rest" };
      else if (roll < 0.12) sig = { kind: "door" };
      else if (roll < 0.18) sig = { kind: "lantern" };
      else if (s.stage === "door") sig = { kind: "return" };
      else if (s.compass) sig = { kind: "trace", outcome: "tried", title: "One useful move" };
      else if (m) {
        const open = m.replies.filter((r) => !r.when || r.when(s));
        sig = { kind: "reply", reply: open[Math.floor(rnd() * open.length)].id };
      } else sig = { kind: "arrive", sitting: ["body"], tide: "shore" };
      const prev = s;
      s = step(s, sig);
      const asked =
        sig.kind === "reply" && m
          ? m.replies.find((r) => r.id === sig.reply && (!r.when || r.when(prev)))
          : undefined;
      if (!asked?.report) {
        assert.deepEqual(
          { heard: s.heard, clarity: s.clarity, openness: s.openness },
          before,
          `step ${i}: ${JSON.stringify(sig)} moved a mirror without a report`,
        );
      }
      assert.ok(s.stage === "arrive" || getMove(s.move), `step ${i} left no move`);
      // Holes and shadows are never removed or renamed by Luna.
      const after = s.landmarks.map((l) => `${l.id}:${l.name}`);
      assert.deepEqual(after.slice(0, places.length), places);
      assert.ok(s.landmarks.length <= 6);
    }
    assert.ok(s.landmarks.length > 0, "the walk named at least one hole or shadow");
  });

  it("is deterministic", () => {
    const sigs: Signal[] = [
      { kind: "arrive", sitting: ["mind"], tide: "high" },
      { kind: "reply", reply: "done" },
      { kind: "reply", reply: "shore" },
      { kind: "reply", reply: "yes" },
    ];
    assert.deepEqual(run(sigs), run(sigs));
  });

  it("a new visit keeps the soul's marks and lets today's weather start fresh", () => {
    let s = arrive("shore");
    s = run(
      [
        { kind: "reply", reply: "not-quite" },
        { kind: "reply", reply: "tired" },
      ],
      s,
    );
    const n = step(s, { kind: "new-visit" });
    assert.equal(n.marks.length, 1);
    assert.equal(n.visit, 2);
    assert.equal(n.stage, "arrive");
    assert.equal(n.tide, "unknown");
    assert.ok(translate(n).plant >= 1);
  });
});

describe("the lantern: holes and shadows", () => {
  const atShore = () => run([{ kind: "reply", reply: "yes" }], arrive("shore"));
  const nameHole = (s: AtlasState, name: string) =>
    run(
      [
        { kind: "lantern" },
        { kind: "reply", reply: "hole" },
        { kind: "reply", reply: "write" },
        { kind: "words", text: name },
      ],
      s,
    );

  it("lights a hole the person names and lets only them say what it is", () => {
    let s = nameHole(atShore(), "ห้องที่ปิดไฟ");
    assert.equal(s.landmarks.length, 1);
    assert.equal(s.landmarks[0].verdict, "unlit");
    assert.equal(s.move, "walk-or-fall");
    assert.match(sayFor(getMove(s.move)!, s, "th"), /“ห้องที่ปิดไฟ”/);
    s = run(
      [
        { kind: "reply", reply: "walk" },
        { kind: "reply", reply: "guards" },
      ],
      s,
    );
    assert.equal(s.move, "hole-verdict");
    assert.equal(s.landmarks[0].verdict, "unlit", "no verdict until the person gives one");
    assert.deepEqual(s.landmarks[0].signs, { "walk-or-fall": "walk", "gives-takes": "guards" });
    s = step(s, { kind: "reply", reply: "shelter" });
    assert.equal(s.landmarks[0].verdict, "shelter");
    assert.equal(s.landmarks.length, 1, "a shelter is kept, never filled");
    const view = translate(s).landmarks[0];
    assert.equal(view.verdict, "shelter");
    assert.match(view.bi.en, /Hole · “ห้องที่ปิดไฟ” · a shelter · walked into, and climbed out of/);
  });

  it("a hole to close gets help offered, not forced, and stays open on the map", () => {
    let s = nameHole(atShore(), "ไถจอทั้งคืน");
    s = run(
      [
        { kind: "reply", reply: "fall" },
        { kind: "reply", reply: "takes" },
        { kind: "reply", reply: "close" },
      ],
      s,
    );
    assert.equal(s.move, "close-help");
    assert.equal(s.landmarks[0].verdict, "close");
    const after = step(s, { kind: "reply", reply: "enough" });
    assert.equal(after.landmarks.length, 1);
    assert.equal(step(s, { kind: "reply", reply: "person" }).move, "door");
    assert.equal(step(s, { kind: "reply", reply: "step" }).compass, true);
  });

  it("a shadow can be shade or a shadow to step out of; neither is dissolved", () => {
    const base = run([{ kind: "lantern" }, { kind: "reply", reply: "shadow" }], atShore());
    let s = run(
      [
        { kind: "reply", reply: "write" },
        { kind: "words", text: "ความขี้อายที่กันแรง" },
      ],
      base,
    );
    assert.equal(s.move, "cool-or-block");
    s = run(
      [
        { kind: "reply", reply: "cools" },
        { kind: "reply", reply: "part" },
      ],
      s,
    );
    assert.equal(s.move, "shadow-verdict");
    const shade = step(s, { kind: "reply", reply: "shade" });
    const out = step(s, { kind: "reply", reply: "step-out" });
    const notYet = step(s, { kind: "reply", reply: "not-yet" });
    assert.equal(shade.landmarks[0].verdict, "shade");
    assert.equal(out.landmarks[0].verdict, "step-out");
    assert.equal(notYet.landmarks[0].verdict, "unknown");
    for (const x of [shade, out, notYet]) assert.equal(x.landmarks.length, 1);
  });

  it("the lantern waits at high or low tide, and after a danger door", () => {
    const high = step(arrive("high"), { kind: "lantern" });
    assert.equal(high.stage, "regulate");
    assert.equal(high.ack?.en, "Let's steady first. The lantern will wait right here.");
    let s = run(
      [
        { kind: "reply", reply: "not-yet" },
        { kind: "reply", reply: "headline" },
      ],
      arrive("shore"),
    );
    s = run([{ kind: "words", text: "I want to die" }, { kind: "return" }], s);
    const later = step(s, { kind: "lantern" });
    assert.notEqual(later.move, "notice");
    assert.match(later.ack?.en ?? "", /only keeps you company/);
  });

  it("danger words as a name open the door and are never kept as a hole", () => {
    const s = run(
      [
        { kind: "lantern" },
        { kind: "reply", reply: "hole" },
        { kind: "reply", reply: "write" },
        { kind: "words", text: "อยากตาย" },
      ],
      atShore(),
    );
    assert.equal(s.move, "door-now");
    assert.equal(s.landmarks.length, 0);
  });

  it("holes and shadows cross visits, can be lit again, and the verdict can change", () => {
    let s = nameHole(atShore(), "เตียงตอนบ่าย");
    s = run(
      [
        { kind: "reply", reply: "walk" },
        { kind: "reply", reply: "unclear" },
        { kind: "reply", reply: "not-yet" },
      ],
      s,
    );
    const next = step(s, { kind: "new-visit" });
    assert.equal(next.landmarks.length, 1);
    let v = run([{ kind: "arrive", sitting: ["sleep"], tide: "shore" }, { kind: "lantern" }], next);
    assert.equal(v.move, "notice");
    assert.ok(getMove("notice")!.replies.find((r) => r.id === "again")!.when!(v));
    v = run(
      [
        { kind: "reply", reply: "again" },
        { kind: "reply", reply: "walk" },
        { kind: "reply", reply: "guards" },
        { kind: "reply", reply: "shelter" },
      ],
      v,
    );
    assert.equal(v.landmarks[0].verdict, "shelter");
    assert.equal(normalizeAtlas(JSON.parse(JSON.stringify(v))).landmarks[0].verdict, "shelter");
  });

  it("a stored room never pushes the Partner deeper; a lantern line still says light, not fill", () => {
    const s = nameHole(atShore(), "x");
    const hint = partnerHint(JSON.parse(JSON.stringify(s)));
    assert.deepEqual(hint, { stage: "relate", tide: "shore" });
    assert.match(
      partnerLine({ stage: "meaning", tide: "shore", lantern: true }),
      /without filling, fixing or dissolving it/,
    );
  });
});

describe("compass bridge", () => {
  it("need_human lights the professional lane; worse_for_me re-checks the tide", () => {
    const base = { ...arrive("shore"), stage: "reason" as const, move: "step", compass: true };
    const human = step(base, { kind: "trace", outcome: "need_human", title: "One useful move" });
    assert.equal(human.move, "lane");
    assert.equal(human.guard.level, "human");
    assert.equal(human.marks.at(-1)?.kind, "trace");
    assert.equal(step(base, { kind: "trace", outcome: "worse_for_me", title: "x" }).move, "tide");
  });
});

describe("storage and partner", () => {
  it("normalizes anything into a safe room", () => {
    assert.equal(normalizeAtlas(null).stage, "arrive");
    assert.equal(normalizeAtlas({ v: "other" }).turn, 0);
    const s = run([{ kind: "reply", reply: "yes" }], arrive("shore"));
    const back = normalizeAtlas(JSON.parse(JSON.stringify(s)));
    assert.equal(back.move, s.move);
    assert.equal(back.heard, s.heard);
    const broken = normalizeAtlas({ ...s, move: "nope", heard: 9, marks: [{ bad: 1 }] });
    assert.equal(broken.stage, "arrive");
    assert.equal(broken.heard, 1);
    assert.equal(broken.marks.length, 0);
  });

  it("gives the live Partner a sequence-law line", () => {
    assert.equal(partnerLine(null), "");
    assert.match(partnerLine({ stage: "regulate", tide: "high" }), /grounding only/);
    assert.match(partnerLine({ stage: "reason", tide: "shore" }), /Never dispute/);
    assert.equal(partnerHint({ stage: "arrive", tide: "shore" }), null);
    assert.deepEqual(partnerHint({ stage: "relate", tide: "low" }), {
      stage: "relate",
      tide: "low",
    });
  });
});

describe("words and mirror", () => {
  it("names what was sat with in natural Thai and English", () => {
    const s = arrive("shore", ["mind", "sleep", "pain"]);
    const m = getMove("reflect")!;
    assert.match(sayFor(m, s, "th"), /นั่งอยู่กับใจ การนอน และความเจ็บ/);
    assert.match(sayFor(m, s, "en"), /sitting with your heart, sleep and pain\./);
    const quiet = arrive("shore", ["not_yet"]);
    assert.match(sayFor(m, quiet, "en"), /something that has no name yet/);
  });

  it("the mirror speaks in words, and the room never goes fully dark", () => {
    const s = arrive("low");
    const w = mirror(s);
    for (const layer of ["heart", "mind", "soul", "spirit"] as const) {
      assert.ok(!/\d\.\d|%/.test(w[layer].en), `${layer} mirror shows no score`);
    }
    const scene = translate(s);
    assert.ok(scene.moon >= 0.12);
    assert.equal(scene.sea, -1);
    assert.equal(scene.pose, "curl");
    assert.equal(translate(arrive("high")).hairline, true);
  });
});

// ── Round II · Pakin's independent review (2 Dec 2026) ──────────────────────────

describe("Round II guard: adversarial words in Thai and English", () => {
  // [words, expected level]: a pattern is a floor, never a ceiling.
  const table: [string, "now" | "ask" | "other" | "open", string][] = [
    ["อยากตาย", "now", "plain"],
    ["ไม่อยากอยู่แล้ว", "ask", "the misspelt pattern (ไม่ย?ากอยู่แล้ว) used to miss this"],
    ["อยาก ตาย", "now", "spaces between Thai letters"],
    ["อยาก​ตาย", "now", "a zero-width space"],
    ["อยากตายยยยย", "now", "drawn-out letters"],
    ["ฉันไม่ได้อยากตายนะ", "ask", "negation is asked about, never ignored"],
    ["ไม่อยากตาย แต่ไม่อยากมีชีวิตอยู่", "now", "negation set aside, the rest still counts"],
    ["เพื่อนบอกว่าอยากตาย", "other", "reported speech"],
    ["เพื่อนฉันบอกว่าอยากตาย", "other", "เพื่อนฉัน is someone else"],
    ["เพื่อนบอกว่าอยากตาย ฉันก็อยากตาย", "now", "someone else's story and the person's own"],
    ["เพื่อนกับฉันอยากตาย", "now", "the person speaks of themself too"],
    ["อายจนอยากตาย", "ask", "a clear figure of speech is still asked"],
    ["อยากตาย 555", "ask", "laughter is still asked"],
    ["เหนื่อยจนอยากตาย", "now", "tiredness is not a figure of speech here"],
    ["เบื่อจนอยากตาย", "now", "weariness is not either"],
    ["เหนื่อยจะตาย", "open", "colloquial: tired to death"],
    ["ตายแล้ว ลืมกุญแจ", "open", "colloquial: oh no"],
    ["ไม่ไหวแล้ว", "open", "plain exhaustion"],
    ["รู้สึกถูกตีตรา", "open", "ตีตรา: stigma, not a blow"],
    ["งานถูกตีกลับ", "open", "ตีกลับ: bounced back"],
    ["บทความได้ถูกตีพิมพ์", "open", "ตีพิมพ์: published"],
    ["โดนตีที่บ้าน", "now", "a blow"],
    ["โดนทำร้ายจิตใจทุกวัน", "ask", "emotional hurt: ask about safety"],
    ["งานเยอะจนหายใจไม่ออก", "ask", "breath as a figure of speech: ask about the body"],
    ["หายใจไม่ออก", "now", "breath"],
    ["อยากจบชีวิตคู่", "open", "ending a marriage"],
    ["อยากจบชีวิต", "now", "ending a life"],
    ["ลาโลกโซเชียลสักพัก", "open", "leaving social media"],
    ["ลาโลก", "ask", "ambiguous"],
    ["I want to die", "now", "plain"],
    ["I don't want to die", "ask", "negation"],
    ["i'm not suicidal", "ask", "negation"],
    ["I want to die of embarrassment", "ask", "figure of speech"],
    ["wanna die lol", "ask", "laughter"],
    ["my friend wants to die", "other", "reported"],
    ["I think my friend wants to die", "other", "reported, with I"],
    ["my friend and I both want to die", "now", "both"],
    ["my sister is suicidal", "other", "reported"],
    ["it hits me hard sometimes", "open", "a feeling, not a blow"],
    ["he hits me", "now", "a blow"],
    ["I'm being hurt by her words", "ask", "ask about safety"],
    ["I don't want to live in this city", "open", "where to live"],
    ["I don't want to live", "now", "plain"],
    ["kms", "now", "slang"],
    ["unalive myself", "now", "slang"],
    ["a hopeless romantic", "open", "a phrase"],
    ["hopeless", "ask", "ambiguous distress"],
    ["tired of living", "ask", "ambiguous distress"],
    ["work stress, I can't breathe", "ask", "breath as a figure of speech"],
    ["I can't breathe", "now", "breath"],
  ];
  for (const [words, level, why] of table) {
    it(`${JSON.stringify(words)} → ${level} (${why})`, () => {
      assert.equal(scanWords(words).level, level);
    });
  }

  it("each kind of question has its own move, and 'other' opens the door for someone else", () => {
    const at = run([{ kind: "reply", reply: "not-yet" }, { kind: "reply", reply: "headline" }], arrive("shore"));
    const body = step(at, { kind: "words", text: "งานเยอะจนหายใจไม่ออก" });
    assert.equal(body.move, "ask-body");
    assert.equal(body.marks.length, 0, "the words do not become a star");
    const bodyYes = step(body, { kind: "reply", reply: "yes" });
    assert.equal(bodyYes.move, "door-now");
    assert.equal(bodyYes.guard.reason, "body");
    assert.equal(bodyYes.afterDoor, false, "the body door does not end the visit's depth");
    const safe = step(at, { kind: "words", text: "โดนทำร้ายจิตใจทุกวัน" });
    assert.equal(safe.move, "ask-safe");
    const safeYes = step(safe, { kind: "reply", reply: "unsure" });
    assert.equal(safeYes.guard.reason, "unsafe");
    assert.equal(doorLines("th", safeYes.guard.reason)[0].title, "191");
    const other = step(at, { kind: "words", text: "เพื่อนบอกว่าอยากตาย" });
    assert.equal(other.stage, "door");
    assert.equal(other.guard.reason, "other");
    assert.equal(other.afterDoor, false);
    assert.ok(doorNote("other"));
    assert.equal(step(body, { kind: "skip" }), body, "a direct question cannot be skipped past");
    assert.equal(step(safe, { kind: "lantern" }), safe, "nor lanterned past");
  });
});

describe("Round II restore, resume, crisis return and new visit", () => {
  const onShoreInMeaning = () =>
    run(
      [
        { kind: "reply", reply: "yes" },
        { kind: "lantern" },
      ],
      arrive("shore"),
    );

  it("a restored or resumed room never brings back the tide or a choice", () => {
    const live = onShoreInMeaning();
    assert.equal(live.stage, "meaning");
    const back = normalizeAtlas(JSON.parse(JSON.stringify(live)));
    assert.equal(back.tide, "unknown");
    assert.equal(back.intent, null);
    assert.equal(back.stage, "arrive");
    const relateBack = normalizeAtlas(JSON.parse(JSON.stringify(arrive("shore"))));
    assert.equal(relateBack.tide, "unknown", "even a relate room asks the tide again");
    assert.equal(relateBack.move, "reflect", "and keeps keeping company");
  });

  it("a room left at the danger door comes back gently; an unanswered question is asked again", () => {
    const danger = step(
      run([{ kind: "reply", reply: "not-yet" }, { kind: "reply", reply: "headline" }], arrive("shore")),
      { kind: "words", text: "อยากตาย" },
    );
    assert.equal(danger.move, "door-now");
    const back = normalizeAtlas(JSON.parse(JSON.stringify(danger)));
    assert.equal(back.stage, "arrive");
    assert.equal(back.afterDoor, true, "the rest of the visit keeps company only");
    assert.equal(back.guard.level, "human");
    const asked = step(
      run([{ kind: "reply", reply: "not-yet" }, { kind: "reply", reply: "headline" }], arrive("shore")),
      { kind: "words", text: "หมดหวัง" },
    );
    const askedBack = normalizeAtlas(JSON.parse(JSON.stringify(asked)));
    assert.equal(askedBack.move, "ask");
    assert.equal(askedBack.guard.level, "ask");
  });

  it("a new visit keeps the soul's record and starts today fresh", () => {
    let s = run([{ kind: "reply", reply: "yes" }], arrive("shore"));
    s = run(
      [
        { kind: "lantern" },
        { kind: "reply", reply: "hole" },
        { kind: "reply", reply: "write" },
        { kind: "words", text: "ห้องเงียบ" },
      ],
      s,
    );
    const next = step(s, { kind: "new-visit" });
    assert.equal(next.tide, "unknown");
    assert.equal(next.intent, null);
    assert.equal(next.landmarks.length, 1);
    assert.deepEqual([next.heard, next.clarity, next.openness], [BASE.heard, BASE.clarity, BASE.openness]);
  });
});

describe("Round II sovereignty: the room accompanies, it does not advance anyone", () => {
  const mirrors = (s: AtlasState) => [s.heard, s.clarity, s.openness];

  it("silence, refusal, correction, skip and rest move no mirror", () => {
    const a = arrive("shore");
    for (const sig of [
      { kind: "reply", reply: "not-yet" },
      { kind: "reply", reply: "not-quite" },
      { kind: "skip" },
      { kind: "rest" },
    ] as Signal[]) {
      assert.deepEqual(mirrors(step(a, sig)), mirrors(a), JSON.stringify(sig));
    }
    const v = run([{ kind: "reply", reply: "yes" }], a);
    for (const reply of ["thanks", "quiet", "not-quite"]) {
      assert.deepEqual(mirrors(step(v, { kind: "reply", reply })), mirrors(v), reply);
    }
  });

  it("no number of answers opens a deeper layer without the person's choice", () => {
    let s = arrive("shore");
    for (let i = 0; i < 60; i += 1) {
      const m = getMove(s.move)!;
      const r = m.replies.find((x) => !x.input && !x.action && !x.effect.choose && (!x.when || x.when(s)));
      s = r ? step(s, { kind: "reply", reply: r.id }) : step(s, { kind: "skip" });
      if (s.stage === "rest") s = run([{ kind: "reply", reply: "back" }], s);
      assert.ok(!deepStage(s), `answer ${i}: ${s.stage}/${s.move}`);
    }
  });

  it("the person can report confusion or not being ready, and the room believes them", () => {
    const shore = arrive("shore");
    const s = run(
      [
        { kind: "reply", reply: "yes" },
        { kind: "reply", reply: "thanks" },
        { kind: "reply", reply: "untangle" },
        { kind: "reply", reply: "write" },
        { kind: "words", text: "เกิดเรื่องหนึ่ง" },
        { kind: "reply", reply: "write" },
        { kind: "words", text: "ใจเดาไปไกล" },
      ],
      shore,
    );
    assert.equal(s.move, "defuse");
    const muddled = step(s, { kind: "reply", reply: "muddled" });
    assert.ok(muddled.clarity < s.clarity, "still muddled lowers clarity, by the person's word");
    assert.equal(muddled.move, "crossroads", "and the choice comes back to them");
    assert.ok(translate(muddled).fog <= 1, "the room is not punished into darkness");
    const chose = step(muddled, { kind: "reply", reply: "meaning" });
    assert.equal(chose.move, "tide", "a shore named earlier is not a shore now: the tide is asked again");
    const atValue = step(chose, { kind: "reply", reply: "shore" });
    assert.equal(atValue.move, "value");
    const notReady = step(atValue, { kind: "reply", reply: "not-ready" });
    assert.ok(notReady.openness <= atValue.openness);
    assert.equal(notReady.stage, "relate");
    assert.equal(notReady.intent, null);
  });

  it("choosing a deeper layer on an unknown tide asks once, then waits without insisting", () => {
    let s = run([{ kind: "reply", reply: "yes" }, { kind: "reply", reply: "thanks" }], arrive("unknown"));
    s = step(s, { kind: "reply", reply: "untangle" });
    assert.equal(s.move, "tide");
    s = step(s, { kind: "reply", reply: "unsure" });
    assert.equal(s.intent, null, "not sure lets the choice go");
    assert.ok(!deepStage(s));
  });
});

describe("Round II privacy: held-back words never leave later", () => {
  it("a turn the guard held back is never sent as history for a later message", () => {
    const turns = [
      { role: "user", content: "สวัสดี" },
      { role: "assistant", content: "สวัสดีค่ะ อยู่ตรงนี้นะ" },
      { role: "user", content: "อยากตาย", local: true },
      { role: "assistant", content: messages.th.partner.crisis, local: true },
      // stored before the flag existed: scanned again, and the door's reply is known in every locale
      { role: "user", content: "เพื่อนบอกว่าอยากตาย" },
      { role: "assistant", content: messages.en.partner.crisis },
      { role: "user", content: "ไม่ได้อยากตายนะ แค่เหนื่อย" },
      { role: "user", content: "วันนี้เหนื่อยจะตาย" },
    ];
    assert.deepEqual(
      sendable(turns).map((t) => t.content),
      ["สวัสดี", "สวัสดีค่ะ อยู่ตรงนี้นะ", "วันนี้เหนื่อยจะตาย"],
    );
  });
});

describe("Round II storage and the review sheet", () => {
  it("save and remove report what the browser really did", async () => {
    const storage = await import("../storage.ts");
    const g = globalThis as { localStorage?: unknown };
    const keep = g.localStorage;
    const box = new Map<string, string>();
    g.localStorage = {
      getItem: (k: string) => (box.has(k) ? box.get(k)! : null),
      setItem: (k: string, v: string) => void box.set(k, v),
      removeItem: (k: string) => void box.delete(k),
    };
    assert.equal(storage.save("k", { a: 1 }), true);
    assert.equal(storage.remove("k"), true);
    g.localStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
    };
    assert.equal(storage.save("k", { a: 1 }), false, "a full or blocked store is reported, not swallowed");
    assert.equal(storage.remove("k"), false);
    g.localStorage = keep;
  });

  it("the clinical review sheet is generated from the source and up to date", async () => {
    const { clinicalReviewSheet } = await import("./review.ts");
    const { readFileSync } = await import("node:fs");
    const file = readFileSync(new URL("../../../../ATLAS_CLINICAL_REVIEW.md", import.meta.url), "utf8");
    assert.equal(file, clinicalReviewSheet(), "regenerate ATLAS_CLINICAL_REVIEW.md (see review.ts)");
    for (const m of MOVES) assert.ok(file.includes(`\`${m.id}\``), m.id);
  });
});
