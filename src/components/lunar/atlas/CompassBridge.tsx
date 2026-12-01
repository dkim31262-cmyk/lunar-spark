import { useState } from "react";
import {
  ALLOWED,
  chooseExperiment,
  isClarification,
  makeTrace,
  normalizeCompass,
  OUTCOMES,
  type Clarification,
  type CompassState,
  type Experiment,
  type Outcome,
} from "@/lib/lunar/core";
import { messages } from "@/lib/lunar/i18n";
import { load, save, STATE_KEY, TRACE_KEY } from "@/lib/lunar/storage";
import type { View } from "./copy";
import { Tx } from "./Tx";

type AxisKey = keyof typeof ALLOWED;
const AXIS_KEYS: AxisKey[] = ["capacity", "direction", "friction", "support"];

function readCompass(): Partial<CompassState> {
  const raw = load<Record<string, unknown>>(STATE_KEY, {});
  const out: Record<string, string> = {};
  for (const k of AXIS_KEYS) {
    const v = String(raw?.[k] ?? "");
    if ((ALLOWED[k] as readonly string[]).includes(v)) out[k] = v;
  }
  return out as Partial<CompassState>;
}

/**
 * The Atlas's bridge into Claude's Compass. It renders the Compass constructs as they are
 * (core.ts is not rewritten) and writes to the same keys, so the home Ledger sees the trace.
 */
export function CompassBridge({
  view,
  onTrace,
  onClose,
}: {
  view: View;
  onTrace: (outcome: Outcome, title: string) => void;
  onClose: () => void;
}) {
  const [picked, setPicked] = useState<Partial<CompassState>>(readCompass);
  const [result, setResult] = useState<Experiment | Clarification | null>(null);
  const th = messages.th.compass;
  const en = messages.en.compass;
  const complete = AXIS_KEYS.every((k) => picked[k]);

  function choose(confirmed: boolean) {
    let full: CompassState;
    try {
      full = normalizeCompass(picked);
    } catch {
      return;
    }
    save(STATE_KEY, full);
    setResult(chooseExperiment(full, { rest_not_yet_confirmed: confirmed }));
  }

  function record(outcome: Outcome, exp: Experiment) {
    try {
      const trace = makeTrace(normalizeCompass(picked), exp, outcome, "");
      const rows = load<unknown[]>(TRACE_KEY, []);
      save(TRACE_KEY, [...(Array.isArray(rows) ? rows : []), trace].slice(-200));
    } catch {
      // Storage is a convenience; the room still keeps the mark.
    }
    onTrace(outcome, exp.title);
  }

  return (
    <div className="atl-compass" role="region" aria-label="Compass">
      <div className="atl-compass-head">
        <b>Compass</b>
        <button type="button" className="atl-text-btn" onClick={onClose}>
          <Tx t={{ th: "ปิด", en: "Close" }} view={view} inline />
        </button>
      </div>

      {result === null ? (
        <>
          {AXIS_KEYS.map((k) => (
            <fieldset key={k} className="atl-axis-row">
              <legend>
                <b>{en[k].title}</b>{" "}
                <span className="atl-muted">
                  <Tx t={{ th: th[k].hint, en: en[k].hint }} view={view} inline />
                </span>
              </legend>
              <div className="atl-chips">
                {(ALLOWED[k] as readonly string[]).map((v) => {
                  const on = picked[k] === v;
                  const label = {
                    th: (th[k].options as Record<string, string>)[v],
                    en: (en[k].options as Record<string, string>)[v],
                  };
                  return (
                    <button
                      key={v}
                      type="button"
                      className={on ? "atl-chip on" : "atl-chip"}
                      aria-pressed={on}
                      onClick={() => setPicked((p) => ({ ...p, [k]: v }))}
                    >
                      <Tx t={label} view={view} />
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
          <button
            type="button"
            className="atl-primary"
            disabled={!complete}
            onClick={() => choose(false)}
          >
            <Tx
              t={{ th: "ให้ Compass เลือกก้าวเล็ก", en: "Let Compass choose a small step" }}
              view={view}
              inline
            />
          </button>
          {!complete ? (
            <p className="atl-muted atl-small">
              <Tx t={{ th: th.needFour, en: en.needFour }} view={view} />
            </p>
          ) : null}
        </>
      ) : isClarification(result) ? (
        <div className="atl-exp">
          <p className="atl-say-sm">
            <Tx t={{ th: th.restQuestion, en: en.restQuestion }} view={view} />
          </p>
          <div className="atl-replies">
            <button type="button" className="atl-reply" onClick={() => choose(true)}>
              <Tx t={{ th: th.restYes, en: en.restYes }} view={view} />
            </button>
            <button
              type="button"
              className="atl-reply"
              onClick={() => {
                setPicked((p) => ({ ...p, direction: undefined }));
                setResult(null);
              }}
            >
              <Tx t={{ th: th.restNo, en: en.restNo }} view={view} />
            </button>
          </div>
        </div>
      ) : (
        <div className="atl-exp">
          <h4 lang="en">{result.title}</h4>
          <dl>
            <dt>{en.step}</dt>
            <dd lang="en">{result.smallest_step}</dd>
            <dt>{en.stop}</dt>
            <dd lang="en">{result.stop_rule}</dd>
            <dt>{en.reality}</dt>
            <dd lang="en">{result.reality_question}</dd>
            <dt>{en.window}</dt>
            <dd lang="en">{result.return_window}</dd>
          </dl>
          <p className="atl-muted atl-small" lang="en">
            {result.authority_note}
          </p>
          <div className="atl-chips">
            {OUTCOMES.map((o) => (
              <button
                key={o}
                type="button"
                className={
                  o === "need_human" || o === "worse_for_me" ? "atl-chip spark" : "atl-chip"
                }
                onClick={() => record(o, result)}
              >
                {en.outcomes[o].btn}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
