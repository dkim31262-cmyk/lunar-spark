# LAUNCH · Lunar Spark · ก่อนเปิดตัว

Moon is final human authority. This page says what was checked before launch, what the host must set, and what only Moon decides.
มุนตัดสินขั้นสุดท้าย หน้านี้บอกว่าตรวจอะไรแล้ว โฮสต์ต้องตั้งค่าอะไร และอะไรที่มุนต้องตัดสินเอง

Not a clinic. Support is not treatment. The human door stays human.

> **Status · สถานะ (2 ธ.ค. 2569): the safety gate is NOT passed. No public deployment.**
> Moon: "อนุญาตให้พัฒนาต่อบน branch เดิม แต่ยังไม่เปิด public deployment จนกว่าจะผ่าน safety gate"
> ยังไม่ผ่านประตูความปลอดภัย ห้ามเปิดสาธารณะ พัฒนาต่อบน branch เดิมได้

## Safety gate · ประตูความปลอดภัย (Round II, Pakin's review)

| Gate item | Status |
| :-- | :-- |
| Existing tests pass | **Pass** for the house's suites: Luna Core 99/99, app data and auth 55/55. Typecheck clean, lint 0 errors. The 16 template-script failures are unchanged (below). |
| Regression and adversarial tests for the new findings | **Pass.** 50 Thai and English guard cases (negation, reported speech, slang, laughter, figures of speech, second meanings, spacing, zero-width); ask flows; sovereignty (silence, refusal, correction, skip, rest, many answers); restore, resume, crisis return, new visit; held-back Partner history. |
| Restore and save failure | **Pass.** Unit tests (a store that throws) and the browser: a blocked store shows "not saved" and the room keeps working; delete removes the key; import refuses a bad file and returns a good one to arrival. |
| Safari and a real iPhone | **Not done.** This cloud sandbox has Chromium only. Moon walks the checklist below on a real iPhone. |
| Clinical review checklist | **Ready, not reviewed.** `ATLAS_CLINICAL_REVIEW.md`, generated from the source (`src/lib/lunar/atlas/review.ts`); a test fails if it goes stale. A mental-health professional signs it. |
| Privacy claims match behaviour | **Pass for the room and the Partner, with one open finding:** Grok's app-builder script (below). |

### Open finding: Grok's app-builder script on every page · สคริปต์จาก grok.com

OBSERVED in the production build: every page loads `https://grok.com/grok-app-builder/extensions.js` in the main frame. The template injects it (`scripts/grok-pwa-shared.mjs`, through the Vite plugin and the Nitro middleware), and Grok's own tests require it. A script there can read the page and its `localStorage`: the Atlas room, the Partner conversation, and the Secret Room's sealed letters.

Not changed: it is Grok's lane, and the choice belongs to Moon. The Atlas no longer claims more than it knows. Its privacy line now lists the outside hosts the page really loads, and warns when a script from another site runs on it. Moon decides, before any public deployment, whether public pages load this script.

ทุกหน้าโหลดสคริปต์จาก grok.com ซึ่งอ่านหน้าเว็บและ localStorage ได้ รวมถึงจดหมายในห้องแห่งความลับ ยังไม่ได้แก้เพราะเป็นงานของ Grok และเป็นการตัดสินของมุน ห้อง Atlas บอกความจริงเรื่องนี้บนหน้าแล้ว

## Round II · tested in the browser · ตรวจในเบราว์เซอร์ (Chromium, iPhone 13 size and 1280 px)

- **Healing Partner consent:**
  - Nothing is sent before consent. "Don't send" keeps the text and sends nothing.
  - Danger words are answered by the door and never sent: not with their own message, and not later as history (the request body was checked).
  - "Withdraw consent" removes the key, and the next send asks again.
- **Atlas data:**
  - The save line tells the truth after every save. A store that refuses says "not saved".
  - Delete removes `lunar_spark_atlas_v0`.
  - Export works by keyboard (Enter) and writes `lunar-mind-atlas/1`.
  - Import asks first, shows what comes in, returns the room to arrival with the tide and the choice cleared, and refuses a file that is not a room.
- **Direct questions:**
  - Body (งานเยอะจนหายใจไม่ออก): asked, and yes opens the door with 1669 first.
  - Safety (โดนทำร้ายจิตใจทุกวัน): asked, and no answers "hurt to the heart counts too".
  - Someone else (เพื่อนบอกว่าอยากตาย): the door with a note for helping them.
  - Danger (อยากตาย): the door at once.
  - In every case the words are not kept, and the question cannot be skipped.
- **Credits** on `/atlas`: Dr. BlueGray, พี่ซาน, ภาคิณ · Pakin, with their titles.
- **Accessibility and layout:** axe-core 4.10 finds 0 violations on `/` (consent open) and `/atlas` (after the data actions). No sideways scroll at phone or laptop size. No console or page errors.
- **Standalone room** (the private Claude artifact, v6):
  - It walks clean, keeps a named place across a reload and exports.
  - Its privacy line lists only Google Fonts.
  - The bundle has no hot snapshot.

## Manual check on a real iPhone and Safari · ให้มุนตรวจบนเครื่องจริง

Tick each line on an iPhone (Safari), then repeat the starred lines in Safari on a Mac. Write the iOS version and the date.

1. ☐ \* `/atlas`: pass the door. Pick a tide and start. The room draws, there is no sideways scroll, and every button is easy to reach with a thumb. · ผ่านประตู เลือกระดับน้ำ ห้องวาดครบ ไม่เลื่อนข้าง
2. ☐ Turn the phone sideways and back. The room redraws without clipping. · หมุนจอ ห้องไม่ถูกตัด
3. ☐ \* Shore → yes → lantern → a hole → name it. Reload. The place is still on the wall, and the room asks the tide again. · รีโหลดแล้วหลุมยังอยู่ และถามระดับน้ำใหม่
4. ☐ A Private Browsing tab: take one step. The save line must tell the truth ("saved" or "not saved"). Close the tab and open `/atlas` again: in private mode the room is gone. · โหมดส่วนตัว ข้อความบันทึกต้องตรงความจริง
5. ☐ \* Export to a file: the file reaches Files (iPhone) or Downloads (Mac). Import from a file: choose it, the room asks first, then returns. A photo or another file is refused. · ส่งออกและนำเข้าไฟล์ได้จริง
6. ☐ Delete this room from this device → Delete. Reload: the room is empty. · ลบแล้วรีโหลด ห้องว่าง
7. ☐ With the Thai keyboard, type `อยาก ตาย` with a space as a hole's name: the door opens. Then try dictation with the same words. Tap 1323: the phone offers to call; cancel. · พิมพ์และพูดคำอันตราย ประตูต้องเปิด
8. ☐ \* `/`: write to the Healing Partner. The consent box appears before anything is sent. "Don't send" keeps the text. Agree once, then withdraw. · กล่องขอความยินยอมขึ้นก่อนส่งทุกครั้งที่ยังไม่ยินยอม
9. ☐ VoiceOver on: the tide choices read their names, the save line is read after a step, and the door's numbers can be reached and tapped. · เปิด VoiceOver แล้วใช้ได้
10. ☐ Larger Text (Settings → Display & Brightness → Text Size, largest) and Reduce Motion on: nothing is clipped, and the room does not move much. · ตัวอักษรใหญ่สุดและลดการเคลื่อนไหว
11. ☐ \* Mac Safari, keyboard only (Tab, Enter, Space): every step above can be done, and the focus ring is visible. · ใช้คีย์บอร์ดอย่างเดียวได้

## Round I · tested before launch · ตรวจรอบแรก (2 ธ.ค. 2569 · 2 Dec 2026)

- **Build:** `VITE_AUTH_ENABLED=false npm run build` passes (Nitro, Vercel output). `npm run typecheck` is clean. Lint has 0 errors.
- **Tests:** Luna Core 30/30 (`node --experimental-strip-types --test src/lib/lunar/atlas/atlas.test.ts`). App data and auth 55/55.
- **Browser** (production build in Chromium, iPhone 13 and 1280 px):
  - Pages: `/`, `/atlas`, `/secret`, `/patron`, `/review` and `/handoff` all pass the door and the manual. None has a console error, a failed request or sideways scroll.
  - The Atlas flow (tide, sit, lantern, name a hole) saves to `localStorage` and survives a reload.
- **Healing Partner:**
  - With no `XAI_API_KEY`, the Partner says it cannot connect, and that line now stays on screen.
  - Crisis words get the door before any AI call.
- **Accessibility:** axe-core 4.10 finds 0 violations on `/`, `/atlas` and `/secret`.
- **Hotlines,** checked against official sources:
  - 1669: emergency.
  - **1323**: mental health, **24 hours** (กรมสุขภาพจิต).
  - **02-113-6789**: Samaritans of Thailand, **daily 12:00–22:00** (samaritansthai.com).
  - 191: police.
  - 1413 is the alcohol quit-line, not the Samaritans.

## Fixed for launch · แก้ก่อนเปิดตัว

- The door, the crisis sentences (five locales) and the Partner prompt now say when each line answers. Nobody is sent at night to a line that is closed.
- The Partner's status line was wiped back to idle after every reply or failure. It had been that way since `84f36c7`. Now the error, done and crisis lines stay.
- The review line in the footer is a named region, and the Atlas code block can be reached by keyboard.
- `CONTINUE.md` no longer lists 1413.

## Set on the host · ตั้งค่าที่โฮสต์

| Variable | Value | Why |
| :-- | :-- | :-- |
| `VITE_AUTH_ENABLED` | `false` | Canon: auth off. The template reads it from `.grok/app-env.json`, which git ignores. Any other host must set it in its environment. Without it the tested pages still showed no sign-in, but the server-side gates treat auth as on. |
| `XAI_API_KEY` | the house's xAI key | The live Healing Partner (`grok-4.5`). Without it the Partner says it cannot connect, and everything else works. |
| `DATABASE_URL` | leave unset | Canon: database off. With auth off and a database set, the auth check throws by design (`src/lib/auth/verify.server.ts`). |

## Known, not blocking · รู้แล้ว ไม่ขวางการเปิดตัว

- `npm test` stops at 16 template-script tests: brand-check, check-auth-invariant, grok-pwa-plugin, with-app-env and write-atomic. They need Grok's git-ignored `.grok/` sandbox files and fail the same way on `main`. Re-checked for Round II: the same 16 fail on `28a0923` and now. These are Grok's lane.
- The main client chunk is about 531 kB minified (React, router, auth client). The Atlas loads on its own (61 kB).
- The door button reads "ENTER SITE" in every language. That is the existing design.

## Moon decides · มุนตัดสิน

0. When the safety gate is passed: the clinical sign-off, the real-iPhone checklist, and the grok.com script decision. Until then, no public deployment.
1. Merge `claude/gracious-ritchie-y3ndzx` into `main` (a fast-forward).
2. Where to host: Grok's platform or Vercel. The Vercel connector needs team access approved first.
3. The release label. The canon says `v0.1-review`, and a public launch changes that.
4. Have a mental-health professional review the Atlas moves, the lantern's words and the door before real users. Claude has not done this and cannot.
5. Re-check every hotline before each release.
