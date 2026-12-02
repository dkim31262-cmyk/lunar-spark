import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "@/components/lunar/Locale";
import { SIT_IDS, type SitId } from "@/lib/lunar/canon";
import { normalizeCompass, type CompassState } from "@/lib/lunar/core";
import { ATLAS_KEY, partnerHint } from "@/lib/lunar/atlas/core";
import { scanWords, sendable } from "@/lib/lunar/atlas/guard";
import { sitWithPartner } from "@/lib/lunar/sit";
import {
  load,
  PARTNER_CONSENT_KEY,
  PARTNER_KEY,
  remove,
  STATE_KEY,
  save,
} from "@/lib/lunar/storage";

/** `local`: held back by the guard. It stays on this device and is never sent as history. */
type Turn = { role: "user" | "assistant"; content: string; local?: boolean };

/**
 * One guard for the whole house: the Atlas's scanWords. Danger, a direct-question case, or
 * someone else at risk never leaves this device; the human door answers instead.
 */
const atRisk = (text: string) => scanWords(text).level !== "open";

export function Partner() {
  const { locale, m } = useI18n();
  const [sitting, setSitting] = useState<SitId[]>([]);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(m.partner.idle);
  const [consent, setConsent] = useState(false);
  const [askConsent, setAskConsent] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = load<{ sitting?: SitId[]; turns?: Turn[] }>(PARTNER_KEY, {});
    if (Array.isArray(stored.sitting)) {
      setSitting(stored.sitting.filter((id) => (SIT_IDS as readonly string[]).includes(id)) as SitId[]);
    }
    setConsent(load<string>(PARTNER_CONSENT_KEY, "") === "yes");
    if (Array.isArray(stored.turns)) {
      setTurns(stored.turns.filter((t) => t && (t.role === "user" || t.role === "assistant")).slice(-12));
    }
  }, []);

  // Reset the status line when the language changes, never when a send finishes: the error,
  // done and crisis lines that send() sets must stay on screen.
  const busyRef = useRef(busy);
  busyRef.current = busy;
  useEffect(() => {
    if (!busyRef.current) setStatus(m.partner.idle);
  }, [locale, m.partner.idle]);

  useEffect(() => {
    const node = threadRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [turns, busy]);

  const persist = useMemo(
    () => (nextSit: SitId[], nextTurns: Turn[]) => {
      save(PARTNER_KEY, { sitting: nextSit, turns: nextTurns.slice(-12) });
    },
    [],
  );

  function toggle(id: SitId) {
    setSitting((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 7);
      persist(next, turns);
      return next;
    });
  }

  async function send() {
    const message = draft.trim().slice(0, 280);
    if (!message || busy) return;
    if (atRisk(message)) {
      const next: Turn[] = [
        ...turns,
        { role: "user", content: message, local: true },
        { role: "assistant", content: m.partner.crisis, local: true },
      ];
      setTurns(next);
      persist(sitting, next);
      setDraft("");
      setStatus(m.partner.crisisStatus);
      document.getElementById("professional")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
      return;
    }
    if (!consent) {
      setAskConsent(true);
      return;
    }
    setBusy(true);
    setStatus(m.partner.sending);
    const history = sendable(turns)
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));
    let compass: CompassState | null = null;
    try {
      compass = normalizeCompass(load(STATE_KEY, {}));
    } catch {
      compass = null;
    }
    const nextTurns = [...turns, { role: "user" as const, content: message }];
    setTurns(nextTurns);
    setDraft("");
    try {
      const res = await Promise.race([
        sitWithPartner({
          data: { message, sitting, compass, history, locale, atlas: partnerHint(load(ATLAS_KEY, null)) },
        }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), 16000)),
      ]);
      if (!res.ok) {
        setStatus(res.error);
        setTurns(nextTurns);
        persist(sitting, nextTurns);
        return;
      }
      // If the server's guard held the message back, it stays on this device from now on.
      const done: Turn[] = res.crisis
        ? [...turns, { role: "user", content: message, local: true }, { role: "assistant", content: res.text, local: true }]
        : [...nextTurns, { role: "assistant", content: res.text }];
      setTurns(done);
      persist(sitting, done);
      setStatus(res.crisis ? m.partner.crisisStatus : m.partner.done);
      if (res.crisis) {
        document.getElementById("professional")?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        });
      }
    } catch {
      setStatus(m.partner.timeout);
      setTurns(nextTurns);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="shell partner-stage" id="partner">
      <div className="reader-head">
        <div>
          <div className="eyebrow">{m.partner.kicker}</div>
          <h2>
            {m.partner.h2a}
            <br />
            {m.partner.h2b}
          </h2>
        </div>
        <p>{m.partner.lede}</p>
      </div>

      <div className="partner-grid">
        <div className="partner-presence">
          <div className="spark-stage">
            <div className={busy ? "spark-vessel sitting listening" : "spark-vessel sitting"} aria-hidden="true">
              <span>{busy ? m.partner.vesselBusy : m.partner.vesselIdle}</span>
            </div>
          </div>
          <p className="partner-law">{m.partner.law}</p>
          <a className="partner-compass-link" href="#compass">
            {m.partner.compassLink}
          </a>
        </div>

        <div className="partner-sit">
          <p className="whisper-label">{m.partner.sitLabel}</p>
          <div className="sit-chips">
            {SIT_IDS.map((id) => {
              const on = sitting.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  className={on ? "option active" : "option"}
                  aria-pressed={on}
                  onClick={() => toggle(id)}
                >
                  {m.partner.sit[id]}
                </button>
              );
            })}
          </div>

          <div className="partner-thread" ref={threadRef}>
            {turns.length === 0 ? (
              <blockquote className="circle-note partner-welcome">
                <small>{m.partner.name}</small>
                <p>{m.partner.welcome}</p>
              </blockquote>
            ) : (
              turns.map((turn, i) => (
                <blockquote key={`${turn.role}-${i}`} className="circle-note">
                  <small>{turn.role === "user" ? m.partner.you : m.partner.name}</small>
                  <p>{turn.content}</p>
                </blockquote>
              ))
            )}
            {busy ? (
              <blockquote className="circle-note partner-wait">
                <small>{m.partner.name}</small>
                <p>{m.partner.waiting}</p>
              </blockquote>
            ) : null}
          </div>

          <p className="whisper-label">{m.partner.seedsLabel}</p>
          <div className="sit-chips partner-seeds">
            {m.partner.seeds.map((seed) => (
              <button
                key={seed.label}
                type="button"
                className="option"
                onClick={() => setDraft(seed.text)}
              >
                {seed.label}
              </button>
            ))}
          </div>

          <form
            className="partner-compose"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            <label className="whisper-label" htmlFor="partner-draft">
              {m.partner.draftLabel}
            </label>
            <textarea
              id="partner-draft"
              className="whisper partner-draft"
              maxLength={280}
              value={draft}
              disabled={busy}
              autoComplete="off"
              onChange={(e) => setDraft(e.target.value)}
              placeholder={m.partner.placeholder}
            />
            {askConsent ? (
              <div className="partner-consent" role="group" aria-labelledby="partner-consent-title">
                <p className="whisper-label" id="partner-consent-title">
                  {m.partner.consentTitle}
                </p>
                <p className="partner-consent-body">{m.partner.consentBody}</p>
                <div className="compass-actions">
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => {
                      save(PARTNER_CONSENT_KEY, "yes");
                      setConsent(true);
                      setAskConsent(false);
                      // send() reads consent from state; the next tick sees the yes.
                      setTimeout(() => document.getElementById("partner-send")?.click(), 0);
                    }}
                  >
                    {m.partner.consentYes}
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setAskConsent(false);
                      setStatus(m.partner.consentNoStatus);
                    }}
                  >
                    {m.partner.consentNo}
                  </button>
                </div>
              </div>
            ) : null}
            <div className="compass-actions partner-send-row">
              <button
                id="partner-send"
                className="btn primary"
                type="submit"
                disabled={busy || !draft.trim()}
              >
                {busy ? m.partner.sending : m.partner.send}
              </button>
              <span className="compass-status" role="status" aria-live="polite">
                {status}
              </span>
              {consent ? (
                <button
                  type="button"
                  className="partner-withdraw"
                  onClick={() => {
                    remove(PARTNER_CONSENT_KEY);
                    setConsent(false);
                  }}
                >
                  {m.partner.consentWithdraw}
                </button>
              ) : null}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
