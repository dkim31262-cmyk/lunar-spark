# LAUNCH · Lunar Spark · พร้อมเปิดตัว

Moon is final human authority. This page says what was checked before launch, what the host must set, and what only Moon decides.
มุนตัดสินขั้นสุดท้าย หน้านี้บอกว่าตรวจอะไรแล้ว โฮสต์ต้องตั้งค่าอะไร และอะไรที่มุนต้องตัดสินเอง

Not a clinic. Support is not treatment. The human door stays human.

## Tested · ตรวจแล้ว (2 ธ.ค. 2569 · 2 Dec 2026)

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

- `npm test` stops at 16 template-script tests: brand-check, check-auth-invariant, grok-pwa-plugin, with-app-env and write-atomic. They need Grok's git-ignored `.grok/` sandbox files and fail the same way on `main`. These are Grok's lane.
- The main client chunk is about 531 kB minified (React, router, auth client). The Atlas loads on its own (61 kB).
- The door button reads "ENTER SITE" in every language. That is the existing design.

## Moon decides · มุนตัดสิน

1. Merge `claude/gracious-ritchie-y3ndzx` into `main` (a fast-forward).
2. Where to host: Grok's platform or Vercel. The Vercel connector needs team access approved first.
3. The release label. The canon says `v0.1-review`, and a public launch changes that.
4. Have a mental-health professional review the Atlas moves, the lantern's words and the door before real users. Claude has not done this and cannot.
5. Re-check every hotline before each release.
