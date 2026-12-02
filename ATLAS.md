# LUNAR MIND ATLAS · แผนที่จิตจันทรา

Luna Core, the Healing Partner's core. Built **inside** Lunar Spark, not a new house. Not a clinic.
แกนกลางของ Healing Partner สร้างในบ้าน Lunar Spark ไม่ใช่บ้านใหม่ และไม่ใช่คลินิก

Luna answers by changing a room, not by talking longer and never with a score.
Luna ตอบด้วยการเปลี่ยนห้อง ไม่ใช่ด้วยคำที่ยาวขึ้น และไม่ใช่ด้วยคะแนน

Route: `/atlas` · Core: `src/lib/lunar/atlas/` · Room: `src/components/lunar/atlas/`

Metaphor, not a claim: Luna does not feel. It keeps four kinds of signal in balance and draws them as a room.
นี่คืออุปมาที่ใช้สร้างระบบ ไม่ใช่คำอ้างว่า AI มีหัวใจ

## Four layers, one channel each · สี่ชั้น ชั้นละหนึ่งช่องทาง

| Layer · ชั้น | Axes | Holds · ถือสิ่งใด | Shows in the room as · ปรากฏในห้องเป็น |
| --- | --- | --- | --- |
| Heart · หัวใจ | 1, 4 | the tide the person names; the sense of being heard | the sea in the window; the lamp's warmth |
| Mind · จิตใจ | 2 | clarity between what happened and what was guessed | the fog; two trays on the desk (left: fact, right: guess) |
| Soul · จิตวิญญาณ | 3, 5 | the person's own words, kept across visits | stars on the wall, gold seams beside the window, a growing plant |
| Spirit · จิตตานุภาพ | 5 | what they value; the day's small lights | the moon's phase, never fully dark |
| Guard · ผู้เฝ้าประตู | 6 | danger signals and loops | the human door, lit or open |

The figure's posture is the fold of all four. Words in the mirror strip, never numbers.

## Sequence law · กฎลำดับ

1. **Guard first.** Danger words open the human door at once and are never stored as stars. Ambiguous words get one direct question.
2. **Regulate.** The person names the tide: high (racing), shore (thinking and feeling at once), low (heavy, numb), not sure. High or low → only grounding and attunement. Window of tolerance (Siegel) as plain words; Luna never infers the tide.
3. **Relate.** Reflect and validate until heard.
4. **Reason.** Only on a shore named now, and only when the person chooses "untangle a thought": fact vs guess, defusion, what is in your hands, one Compass step.
5. **Meaning.** Only on a shore named now, and only when the person chooses "what matters to me": values and story, no forced bright side.

Nothing moves on by itself. When relate has kept company, Luna offers a **crossroads**: stay together here, untangle a thought, what matters to me, or rest. No road is better than another. When a chosen layer is complete, the crossroads comes back.
ไม่มีอะไรเลื่อนไปเอง เมื่ออยู่ด้วยกันพอแล้ว Luna เปิดทางแยกให้เลือก: อยู่ตรงนี้ต่อ คลี่ความคิด คุยถึงสิ่งที่สำคัญ หรือพัก ไม่มีทางไหนดีกว่ากัน

Safety mechanics: a tide check before reason or meaning when the tide is unknown and every ~6 moves; three unsettled rounds of steadying → pause + lit door; "heavier" twice → pause.

## Six axes → 40 moves · หกแกน → สี่สิบท่าที

Every move has: Thai and English words, replies, the object in the room it lives in (`focus`), one **never** rule, and a **basis**. Source of truth: `src/lib/lunar/atlas/moves.ts` (the `/atlas` page renders its map from it).

| Axis | Moves | Boundary |
| --- | --- | --- |
| 1 Listening, reflection, safety | reflect, correct, validate, stay, crossroads | reflect only what was said; no surface comfort; never choose for the person |
| 2 Thoughts, beliefs, flexibility | fact, guess, defuse, should, control, step | only at the shore; never dispute a thought |
| 3 Trauma-informed care | pace, protect, now · Lantern: notice, name-place, walk-or-fall, gives-takes, cool-or-block, cast-by | honour protective parts; **never label attachment styles or defences**; never ask for trauma details |
| 4 Emotion and body regulation | exhale, senses, floor, warmth, tide, rest | **no nervous-system claims** (polyvagal physiology is disputed); stop breath work if it makes things worse |
| 5 Meaning, story, values | value, name-it, chapter, light · Lantern: hole-verdict, shadow-verdict | growth noticed, never demanded |
| 6 Boundaries and escalation | ask, ask-body, ask-safe, door-now, door, pause, lane · Lantern: close-help | Luna is not a doctor or a hotline; the room is never a gate |

## Holes and shadows: the Lantern · หลุมและเงา: ตะเกียง

Moon's principle (2026-12-01): Lunar Spark must be able to perceive the holes and shadows in a mind, **not to rush to fill a hole or dissolve a shadow**. Sometimes a hole is a shelter; sometimes a shadow gives shade. Luna only lights them so the person can see what each one is.
หลักของมุน: รับรู้หลุมและเงาในใจ ไม่ใช่เพื่อรีบถมหรือรีบสลาย บางทีหลุมใช้หลบภัย บางทีเงาให้ร่มเงา แค่ส่องให้เขารู้ว่ามันคืออะไร

- **Perceive by invitation, never by inference.** `notice` asks whether there is a hole or a shadow; the person names it in a few words (`name-place`). Danger words in a name go through the guard and are never kept.
- **Illuminate the function.** Hole: `walk-or-fall` (walk in and climb out, or fall in), `gives-takes` (what it guards, what it takes). Shadow: `cool-or-block` (shade, or blocking light), `cast-by` (a part of you, something old, someone's voice). Answers are kept as the landmark's `signs`.
- **The person names it.** `hole-verdict`: shelter, a hole to close slowly, or not yet. `shadow-verdict`: shade, a shadow to step out of, or not yet. Verdicts can change on any later visit (`again`).
- **The room shows it, without filling it.** Shelter: a warm glow and a ladder out. To close: a rail and a lantern at the edge, the lid set beside it, never on it, plus `close-help` (a small Compass step, a person, or "just knowing is enough"). Shade: cool dappled light and a seat. Step out: lit stepping stones; the shadow stays.
- **Gates.** The lantern waits at high or low tide and after a danger door. Up to six landmarks, kept across visits; Luna never removes or renames one (random-walk tested).
- **The live Partner** is told, while the lantern is up, to help the person see what the hole or shadow does for them, without filling, fixing or dissolving it.

## Guard tiers · ระดับของผู้เฝ้าประตู

| Level | Trigger | What happens |
| --- | --- | --- |
| open | — | the door is always visible and tappable |
| pause | 3 unsettled regulation rounds, or "heavier" twice | stop, offer rest, door glows |
| ask | ambiguous words (อยากหายไป, hopeless), or danger words softened by negation, laughter or a figure of speech (ไม่ได้อยากตาย, อยากตาย 555, อายจนอยากตาย, I'm not suicidal) | one direct question; cannot be skipped or lanterned past; yes or unsure → door |
| ask (body) | breath or chest words used as a figure of speech (งานเยอะจนหายใจไม่ออก) | `ask-body`: is your body really struggling to breathe, or is there chest pain? yes or unsure → door with 1669 first |
| ask (safety) | hurt that may not be physical (โดนทำร้ายจิตใจ, being hurt by her words) | `ask-safe`: is someone hurting, threatening or endangering you now? yes or unsure → door with 191; no → "hurt to the heart counts too" |
| other | someone else at risk (เพื่อนบอกว่าอยากตาย, my friend wants to die) | the door opens with a note for helping someone else (1669, 1323, stay with them); the visit is not closed; if the person also speaks of themself, it is `now` |
| human | Compass `need_human`, or the person opens the door | professional lane, door glows; never a prerequisite |
| now | danger words (self-harm, body emergency, someone hurting them) | door opens, words are not stored, the rest of the visit only steadies and keeps company |

Door lines come from the house i18n (`messages[lang].human.lines`): **1669**, **1323**, **02-113-6789** (Samaritans of Thailand), plus **191** when someone is hurting the person, and "your local emergency number" outside Thailand.

## Correction made in the house · สิ่งที่แก้ในบ้าน

`1413` was labelled "Samaritans of Thailand" in `canon.ts`, `i18n.ts` (all five locales) and the Partner prompt in `sit.ts`. **1413 is Thailand's alcohol quit-line** (สายด่วนเลิกเหล้า, Mon–Fri 08:00–20:00). The Samaritans of Thailand answer on **02-113-6789** (findahelpline.com, verified listing; Samaritans' own account). All 23 occurrences are fixed. Re-verify every number before release.

Re-checked 2 Dec 2569 (2026) for launch: the Samaritans line **02-113-6789 answers daily 12:00–22:00 only** (samaritansthai.com contact page), and **1323 answers 24 hours** (Department of Mental Health). The door now shows those hours in all five locales, the Partner prompt sends people to 1669 or 1323 at any hour, and `CONTINUE.md` no longer lists 1413. · ตรวจซ้ำก่อนเปิดตัว: สะมาริตันส์รับสายทุกวัน 12:00–22:00 น. เท่านั้น ส่วน 1323 รับสาย 24 ชั่วโมง ประตูจึงบอกเวลาไว้ทุกภาษา

## Readiness and corrections · ประตูความพร้อมและการแก้คำ (2 ธ.ค. 2569)

Pakin (ChatGPT) reviewed commit `6b01824` and handed over two findings. Both reproduced in the TypeScript source:

- **P0, readiness.** Arriving on an unknown tide, then lantern → "not sure" → lantern, led to `meaning/notice` while the tide was still unknown. The gate only asked whether the tide had been *asked*, not whether the person had *named a shore*. Skip and closing the Compass leaked the same way. A random walk entered reason or meaning off the shore in 134 of 400 walks; now 0.
- **P1, corrections.** "Not quite" added `heard` +0.10 and the corrected word +0.25 (lamp 0.41 → 0.48 → 0.65), so a correction counted as being understood and pushed toward reason. Now Luna says it has taken the word (`TAKEN`), and the room does not brighten or darken for it.
- **Validation** no longer says "anyone carrying this much would be tired" (it assumed what the person carries) and can be answered with "not quite".

ตะเกียงและชั้นคิด/ความหมายรอจนเจ้าของใจบอกเองว่าอยู่พอดีฝั่ง ระหว่างนั้นอยู่ด้วยกันในชั้นเชื่อม พัก ข้าม และประตูคนจริงใช้ได้เสมอ และการแก้คำของ Luna เป็นคำขอบคุณ ไม่ใช่แสงที่สว่างขึ้น

## Round II · Human sovereignty and safety hardening · อธิปไตยของมนุษย์และความปลอดภัย (2 ธ.ค. 2569)

Pakin's independent review of `28a0923` (verdict: conditional pass). Core principle: **the room exists to accompany a human, not to advance a human through a system.** "ตะเกียงมีหน้าที่ให้แสง ไม่ใช่ลากคนให้เดิน"

- **Three things kept apart.** *Heard* is an experience the person confirms, never a score and never a key to the next layer. *Readiness* is a shore named in this visit. *Intention* is a road the person chose at the crossroads or with the lantern. A deeper layer needs readiness and intention; heard opens nothing.
- **Silence, refusal, correction, skip and rest change nothing.** "Not ready" lets the choice go and keeps company. "Still muddled" lowers clarity by the person's word and gives the choice back.
- **Guard v2** (`guard.ts`). One reading of the words: Unicode NFC, lower case, zero-width characters removed, spaces between Thai letters removed, drawn-out letters kept. Negation, laughter, figures of speech and someone else's story are set aside and *asked about*, never ignored; whatever remains still counts. Distress words (เหนื่อย, เครียด, เบื่อ) are never treated as figures of speech. 50 adversarial cases in Thai and English are tests.
- **Restore, resume, crisis return, new visit.** A stored room never brings back a tide or a choice: the tide is unknown again, the choice is cleared, a deeper layer returns to arrival. A room left at the danger door comes back gently and keeps company only. An unanswered direct question is asked again. A new visit keeps the person's marks and starts today's weather fresh.
- **Privacy that matches behaviour.**
  - The room saves in this browser's `localStorage` only, and says so after every save. When a save fails (storage full or blocked) it says the room was *not* saved.
  - "ลบห้องนี้ออกจากเครื่อง" removes the key and reports the result.
  - Export is voluntary: a JSON file (`lunar-mind-atlas/1`) the person keeps. Import checks the format and size (1 MB), shows what will come in, asks before replacing, and always restores to arrival.
  - The Healing Partner asks before anything leaves the device and lists what goes to xAI: the message, up to six earlier messages, the sit-with topics, Compass answers, and the Atlas stage and tide. Danger words, a direct question or someone else at risk never leave the device. Consent can be withdrawn at any time.
  - The Partner's history never carries held-back words: a turn the guard held back stays `local`, and the client and the server both drop such turns (`sendable()` in `guard.ts`).
  - The room's privacy line lists the outside hosts the page really loads, read from the page, and warns when a script from another site runs on it. In the app today that is Google Fonts and Grok's app-builder script (`grok.com`), which the template puts on every page and which can read the page and its `localStorage`. That is an open gate item for Moon (`LAUNCH.md`).
  - The standalone room (`standalone/`, published as a private Claude artifact) has no hot snapshot. Its colophon says words stay in the browser and fonts load from Google Fonts.
- **Clinical review checklist.** `ATLAS_CLINICAL_REVIEW.md` is generated from the source (`review.ts`), and a test fails if it is out of date. Status: **NOT REVIEWED.**
- **Credits** on `/atlas`: Dr. BlueGray (original creator and creative director; final authority) × พี่ซาน (lead system architect and developer), with ภาคิณ · Pakin as independent reviewer and co-designer.

ห้องมีไว้อยู่เป็นเพื่อนคน ไม่ได้มีไว้พาคนเลื่อนขั้นในระบบ การได้ยินเป็นประสบการณ์ที่เจ้าของใจยืนยันเอง ไม่ใช่คะแนน ความพร้อมคือฝั่งที่บอกในวันนี้ และความตั้งใจคือทางที่เขาเลือกเอง

## Invariants (tested in `atlas.test.ts`) · กติกาที่มีการทดสอบ

- A mirror, not a score: the room and mirror strip show words and pictures only.
- **The person is the only source of the mirrors.** Heart, mind and spirit move only on the person's own report ("yes, that's it", "a little lighter", "still muddled", "not ready to talk about this"). Written words, silence, skip, rest, a correction and the number of answers never move them (600-step random walk). A report can lower a mirror, because the room believes the person; the moon never goes fully dark.
- The tide is named, never inferred. **Readiness and intention:** reason and meaning open only on a shore the person named *in this visit* (`ready()` in `core.ts`) **and** a road they chose (`s.intent`, `open()` in `core.ts`); never on an unknown, high or low tide, never after a danger door, never from a restored room. Every road goes through one gate in `show()`: progress, then-chains, revisits, the lantern, the Compass, skip, a spent pool, a return from the door, a restored room and the Partner hint. Answering "not sure" is never pushed toward "shore" (300 seeded walks).
- A correction is taken in words, never counted as being heard: "not quite" and the corrected word leave `heard` and the lamp where they were, and only the person's own yes raises them.
- Danger words never become stars or holes. After a danger door the visit stays in regulate and relate, and the lantern waits.
- Holes and shadows are never filled, dissolved, removed or renamed by Luna; only the person gives a verdict.
- The direct question cannot be skipped past.
- Claude's Compass is called, not rewritten (`chooseExperiment`, `makeTrace`, same storage keys as the Ledger).
- Deterministic: the same signals give the same room.

## For other seats · สำหรับที่นั่งอื่น

- `step(state, signal)` → next state · `translate(state)` → the room · `scanWords(text)` → open, ask (ask, ask-body, ask-safe), now, other · `partnerLine(hint)` → one line appended to the live Partner prompt (the model obeys the sequence law too; the hint never names a deeper layer than relate).
- To add a move: give it `id, axis, layer, stage, focus, priority, name, say, replies, never, basis`. The tests fail if a move lacks Thai or English, a basis, a never rule, or points `then` at a move that does not exist.
- Do not add a meter, score or streak counter to the room. Do not label people.
- Storage: `lunar_spark_atlas_v0`, localStorage only. The Partner's consent: `lunar_spark_partner_consent_v0`.
- After changing a move, a door line or a guard pattern, regenerate the review sheet: `node --experimental-strip-types -e 'import("./src/lib/lunar/atlas/review.ts").then((m) => process.stdout.write(m.clinicalReviewSheet()))' > ATLAS_CLINICAL_REVIEW.md`.

## Not yet · ยังไม่ได้ทำ

- **Safety gate not passed. No public deployment.** (Moon, 2 Dec 2569: develop on the branch; no public deployment until the safety gate passes.)
- Clinical review of every line by a mental-health professional before real users (`ATLAS_CLINICAL_REVIEW.md`).
- A walk-through on real Safari and a real iPhone (`LAUNCH.md` has the checklist). The cloud sandbox has Chromium only.
- The guard reads patterns. It cannot understand meaning, and it will miss some words and over-ask on others.
- Hotline numbers re-checked before any public release.
- Moon decides when this merges to `main`.
