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
4. **Reason.** Only at the shore: fact vs guess, defusion, what is in your hands, one Compass step.
5. **Meaning.** Values and story, no forced bright side.

Safety mechanics: a tide check before reason or meaning when the tide is unknown and every ~6 moves; three unsettled rounds of steadying → pause + lit door; "heavier" twice → pause.

## Six axes → 28 moves · หกแกน → ยี่สิบแปดท่าที

Every move has: Thai and English words, replies, the object in the room it lives in (`focus`), one **never** rule, and a **basis**. Source of truth: `src/lib/lunar/atlas/moves.ts` (the `/atlas` page renders its map from it).

| Axis | Moves | Boundary |
| --- | --- | --- |
| 1 Listening, reflection, safety | reflect, correct, validate, stay | reflect only what was said; no surface comfort |
| 2 Thoughts, beliefs, flexibility | fact, guess, defuse, should, control, step | only at the shore; never dispute a thought |
| 3 Trauma-informed care | pace, protect, now | honour protective parts; **never label attachment styles or defences**; never ask for trauma details |
| 4 Emotion and body regulation | exhale, senses, floor, warmth, tide, rest | **no nervous-system claims** (polyvagal physiology is disputed); stop breath work if it makes things worse |
| 5 Meaning, story, values | value, name-it, chapter, light | growth noticed, never demanded |
| 6 Boundaries and escalation | ask, door-now, door, pause, lane | Luna is not a doctor or a hotline; the room is never a gate |

## Guard tiers · ระดับของผู้เฝ้าประตู

| Level | Trigger | What happens |
| --- | --- | --- |
| open | — | the door is always visible and tappable |
| pause | 3 unsettled regulation rounds, or "heavier" twice | stop, offer rest, door glows |
| ask | ambiguous words (e.g. อยากหายไป, hopeless) | one direct question; cannot be skipped past; yes or unsure → door |
| human | Compass `need_human`, or the person opens the door | professional lane, door glows; never a prerequisite |
| now | danger words (self-harm, body emergency, someone hurting them) | door opens, words are not stored, the rest of the visit only steadies and keeps company |

Door lines come from the house i18n (`messages[lang].human.lines`): **1669**, **1323**, **02-113-6789** (Samaritans of Thailand), plus **191** when someone is hurting the person, and "your local emergency number" outside Thailand.

## Correction made in the house · สิ่งที่แก้ในบ้าน

`1413` was labelled "Samaritans of Thailand" in `canon.ts`, `i18n.ts` (all five locales) and the Partner prompt in `sit.ts`. **1413 is Thailand's alcohol quit-line** (สายด่วนเลิกเหล้า, Mon–Fri 08:00–20:00). The Samaritans of Thailand answer on **02-113-6789** (findahelpline.com, verified listing; Samaritans' own account). All 23 occurrences are fixed. Re-verify every number before release.

## Invariants (tested in `atlas.test.ts`) · กติกาที่มีการทดสอบ

- A mirror, not a score: the room and mirror strip show words and pictures only.
- No punishment: within a visit heart, mind and spirit never go down (600-step random walk).
- The tide is named, never inferred. No reasoning before it is named.
- Danger words never become stars. After a danger door the visit stays in regulate and relate.
- The direct question cannot be skipped past.
- Claude's Compass is called, not rewritten (`chooseExperiment`, `makeTrace`, same storage keys as the Ledger).
- Deterministic: the same signals give the same room.

## For other seats · สำหรับที่นั่งอื่น

- `step(state, signal)` → next state · `translate(state)` → the room · `scanWords(text)` → open, ask, now · `partnerLine(hint)` → one line appended to the live Partner prompt (the model obeys the sequence law too).
- To add a move: give it `id, axis, layer, stage, focus, priority, name, say, replies, never, basis`. The tests fail if a move lacks Thai or English, a basis, a never rule, or points `then` at a move that does not exist.
- Do not add a meter, score or streak counter to the room. Do not label people.
- Storage: `lunar_spark_atlas_v0`, localStorage only.

## Not yet · ยังไม่ได้ทำ

- Clinical review of every line by a mental-health professional before real users.
- Hotline numbers re-checked before any public release.
- Moon decides when this merges to `main`.
