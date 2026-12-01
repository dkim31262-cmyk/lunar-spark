import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createAtlas, normalizeAtlas, partnerLine, partnerHint, sayFor, step } from "./core.ts";
import { doorLines, scanWords } from "./guard.ts";
import { LOCALES, messages } from "../i18n.ts";
import { AXES_INFO, getMove, MOVES } from "./moves.ts";
import { mirror, translate } from "./scene.ts";
import type { AtlasState, Signal } from "./types.ts";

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
        for (const k of ["heard", "clarity", "openness"] as const) {
          assert.ok((r.effect[k] ?? 0) >= 0, `${m.id}/${r.id} must not lower ${k}`);
        }
      }
      if (m.words?.effect.then) assert.ok(getMove(m.words.effect.then), `${m.id} words then`);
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

  it("never reasons before the tide is named", () => {
    let s = arrive("unknown");
    s = step(s, { kind: "reply", reply: "yes" });
    s = step(s, { kind: "reply", reply: "thanks" });
    assert.ok(s.heard >= 0.6);
    assert.equal(s.move, "tide", "tide check comes before reason");
    s = step(s, { kind: "reply", reply: "shore" });
    assert.equal(s.stage, "reason");
  });
});

describe("sequence law", () => {
  it("walks relate → reason → meaning → rest on the person's answers", () => {
    let s = arrive("shore");
    s = run(
      [
        { kind: "reply", reply: "yes" },
        { kind: "reply", reply: "thanks" },
      ],
      s,
    );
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
    assert.equal(s.stage, "meaning");
    s = step(s, { kind: "reply", reply: "people" });
    assert.equal(s.move, "tide", "a check-in on the tide every few moves");
    s = step(s, { kind: "reply", reply: "shore" });
    assert.equal(s.move, "notice", "the lantern is offered after values");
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
    assert.ok(translate(s).moon > 0.5);
  });

  it("a 'should' becomes the first thought move", () => {
    let s = arrive("shore");
    s = run(
      [
        { kind: "reply", reply: "yes" },
        { kind: "reply", reply: "should" },
      ],
      s,
    );
    assert.equal(s.move, "should");
  });

  it("'heavier' re-checks the tide once, and twice pauses instead of pushing on", () => {
    const atDefuse: AtlasState = { ...arrive("shore"), stage: "reason", move: "defuse" };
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

describe("no punishment", () => {
  it("over a long random walk, heart, mind and spirit never go down within a visit", () => {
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
      s = step(s, sig);
      assert.ok(
        s.heard >= before.heard && s.clarity >= before.clarity && s.openness >= before.openness,
      );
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

  it("the live Partner is told to light, not fill", () => {
    const s = nameHole(atShore(), "x");
    const hint = partnerHint(JSON.parse(JSON.stringify(s)));
    assert.equal(hint?.lantern, true);
    assert.match(partnerLine(hint), /without filling, fixing or dissolving it/);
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
