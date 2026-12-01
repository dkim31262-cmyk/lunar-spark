import { useEffect, useMemo, useRef, useState } from "react";
import { SIT_IDS, type SitId } from "@/lib/lunar/canon";
import { messages } from "@/lib/lunar/i18n";
import { load, save } from "@/lib/lunar/storage";
import { ATLAS_KEY, createAtlas, normalizeAtlas, sayFor, step } from "@/lib/lunar/atlas/core";
import { doorLines, doorNote } from "@/lib/lunar/atlas/guard";
import { getMove, LANTERN } from "@/lib/lunar/atlas/moves";
import { mirror, translate } from "@/lib/lunar/atlas/scene";
import {
  LAYERS,
  PATH,
  type AtlasState,
  type Mark,
  type Signal,
  type Tide,
} from "@/lib/lunar/atlas/types";
import { CompassBridge } from "./CompassBridge";
import { Room } from "./Room";
import { plain, UI, type View } from "./copy";
import { Tx } from "./Tx";

export type AtlasStore = { load: () => unknown; save: (s: AtlasState) => void };

const LOCAL: AtlasStore = {
  load: () => load<unknown>(ATLAS_KEY, null),
  save: (s) => {
    save(ATLAS_KEY, s);
  },
};

const TIDE_ORDER: Tide[] = ["high", "shore", "low", "unknown"];

function TideMark({ tide }: { tide: Tide }) {
  const y = tide === "high" ? 7 : tide === "low" ? 17 : 12;
  return (
    <svg viewBox="0 0 32 22" width="32" height="22" aria-hidden="true" className="atl-tidemark">
      {tide === "unknown" ? (
        <path
          d="M2,12 Q8,8 14,12 T26,12 T38,12"
          fill="none"
          stroke="currentColor"
          strokeDasharray="2 3"
          strokeWidth="1.6"
        />
      ) : (
        <>
          <path
            d={`M2,${y} Q8,${y - 3} 14,${y} T26,${y} T38,${y}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect x="2" y={y + 2} width="28" height={20 - y} fill="currentColor" opacity="0.18" />
        </>
      )}
    </svg>
  );
}

function Pacer({ view }: { view: View }) {
  return (
    <div className="atl-pacer" aria-hidden="true">
      <span className="atl-pacer-bar" />
      <span className="atl-pacer-in">
        <Tx t={{ th: "เข้า สี่", en: "In, four" }} view={view} inline />
      </span>
      <span className="atl-pacer-out">
        <Tx t={{ th: "ออก หก", en: "Out, six" }} view={view} inline />
      </span>
    </div>
  );
}

export function Atlas({
  view,
  onView,
  store = LOCAL,
  onState,
}: {
  view: View;
  onView: (v: View) => void;
  store?: AtlasStore;
  onState?: (s: AtlasState) => void;
}) {
  const [state, setState] = useState<AtlasState>(createAtlas);
  const [ready, setReady] = useState(false);
  const [sitting, setSitting] = useState<SitId[]>([]);
  const [tide, setTide] = useState<Tide | null>(null);
  const [draft, setDraft] = useState("");
  const [picked, setPicked] = useState<Mark | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const lineRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);
  const onStateRef = useRef(onState);
  onStateRef.current = onState;

  useEffect(() => {
    setState(normalizeAtlas(store.load()));
    setReady(true);
  }, [store]);

  useEffect(() => {
    if (!ready) return;
    store.save(state);
    onStateRef.current?.(state);
  }, [state, ready, store]);

  useEffect(() => {
    setDraft("");
    if (focusNext.current) {
      focusNext.current = false;
      lineRef.current?.focus({ preventScroll: true });
    }
  }, [state.move, state.turn]);

  function send(sig: Signal) {
    setPicked(null);
    focusNext.current = !!cardRef.current?.contains(document.activeElement);
    setState((s) => step(s, sig));
  }

  const scene = useMemo(() => translate(state), [state]);
  const words = useMemo(() => mirror(state), [state]);
  const move = getMove(state.move);
  const roomLabel = `${plain(UI.roomAria, view)}: ${LAYERS.map((l) => plain(words[l], view)).join(", ")}`;
  const atDoor = state.stage === "door";
  const canSkip = !!move && !atDoor && move.id !== "ask" && move.id !== "rest";
  const canLantern = !!move && !atDoor && move.id !== "ask" && !LANTERN.has(move.id);

  function lines() {
    const th = doorLines("th", state.guard.reason);
    const en = doorLines("en", state.guard.reason);
    return th.map((l, i) => ({ ...l, bi: { th: l.body, en: en[i]?.body ?? l.body } }));
  }

  let content;
  if (state.stage === "arrive" || !move) {
    content = (
      <form
        className="atl-arrive"
        onSubmit={(e) => {
          e.preventDefault();
          if (tide) send({ kind: "arrive", sitting, tide });
        }}
      >
        <p className="atl-who">LUNA</p>
        <div className="atl-say" ref={lineRef} tabIndex={-1}>
          <Tx t={UI.arriveSit} view={view} />
        </div>
        <div className="atl-chips">
          {SIT_IDS.map((id) => {
            const on = sitting.includes(id);
            return (
              <button
                key={id}
                type="button"
                className={on ? "atl-chip on" : "atl-chip"}
                aria-pressed={on}
                onClick={() => setSitting((p) => (on ? p.filter((x) => x !== id) : [...p, id]))}
              >
                <Tx
                  t={{ th: messages.th.partner.sit[id], en: messages.en.partner.sit[id] }}
                  view={view}
                />
              </button>
            );
          })}
        </div>
        <p className="atl-q" id="atl-tide-q">
          <Tx t={UI.arriveTide} view={view} />
        </p>
        <div className="atl-tides" role="radiogroup" aria-labelledby="atl-tide-q">
          {TIDE_ORDER.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={tide === t}
              className={tide === t ? "atl-tide on" : "atl-tide"}
              onClick={() => setTide(t)}
            >
              <TideMark tide={t} />
              <b>
                <Tx t={UI.tide[t]} view={view} inline />
              </b>
              <small>
                <Tx t={UI.tideHint[t]} view={view} />
              </small>
            </button>
          ))}
        </div>
        <button type="submit" className="atl-primary" disabled={!tide}>
          <Tx t={tide ? UI.begin : UI.needTide} view={view} inline />
        </button>
        <p className="atl-muted atl-small">
          <Tx t={UI.private} view={view} />
        </p>
      </form>
    );
  } else if (atDoor) {
    const note = doorNote(state.guard.reason);
    content = (
      <div className="atl-door">
        <p className="atl-who">
          LUNA · <Tx t={UI.layers.guard} view={view} inline />
        </p>
        <div className="atl-say" ref={lineRef} tabIndex={-1} aria-live="assertive">
          {view !== "en" ? <p lang="th">{sayFor(move, state, "th")}</p> : null}
          {view !== "th" ? (
            <p lang="en" className={view === "both" ? "atl-en" : undefined}>
              {sayFor(move, state, "en")}
            </p>
          ) : null}
        </div>
        {note ? (
          <p className="atl-note">
            <Tx t={note} view={view} />
          </p>
        ) : null}
        <p className="atl-q">
          <Tx t={UI.call} view={view} />
        </p>
        <ul className="atl-lines">
          {lines().map((l) => (
            <li key={l.title}>
              <a href={l.href}>
                <b>{l.title}</b>
                <span>
                  <Tx t={l.bi} view={view} />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <button type="button" className="atl-reply" onClick={() => send({ kind: "return" })}>
          <Tx t={UI.back} view={view} inline />
        </button>
      </div>
    );
  } else {
    content = (
      <>
        {state.ack ? (
          <p className="atl-ack">
            <Tx t={state.ack} view={view} />
          </p>
        ) : null}
        <p className="atl-who">
          LUNA · <Tx t={UI.layers[move.layer]} view={view} inline />
        </p>
        <div className="atl-say" ref={lineRef} tabIndex={-1} aria-live="polite">
          {view !== "en" ? <p lang="th">{sayFor(move, state, "th")}</p> : null}
          {view !== "th" ? (
            <p lang="en" className={view === "both" ? "atl-en" : undefined}>
              {sayFor(move, state, "en")}
            </p>
          ) : null}
        </div>
        {move.id === "exhale" ? <Pacer view={view} /> : null}
        {state.compass ? (
          <CompassBridge
            view={view}
            onTrace={(outcome, title) => send({ kind: "trace", outcome, title })}
            onClose={() => send({ kind: "compass-close" })}
          />
        ) : state.inputOpen && move.words ? (
          <form
            className="atl-words"
            onSubmit={(e) => {
              e.preventDefault();
              if (draft.trim()) send({ kind: "words", text: draft });
            }}
          >
            <label htmlFor="atl-words-input">
              <Tx t={move.words.prompt} view={view} />
            </label>
            <input
              id="atl-words-input"
              autoComplete="off"
              maxLength={140}
              placeholder={plain(move.words.placeholder, view)}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="atl-row">
              <button type="submit" className="atl-primary" disabled={!draft.trim()}>
                <Tx t={UI.place} view={view} inline />
              </button>
              <button
                type="button"
                className="atl-text-btn"
                onClick={() => setState((s) => ({ ...s, inputOpen: false }))}
              >
                <Tx t={UI.cancel} view={view} inline />
              </button>
            </div>
            <p className="atl-muted atl-small">
              <Tx t={UI.wordsNote} view={view} />
            </p>
          </form>
        ) : (
          <div className="atl-replies">
            {move.replies
              .filter((r) => !r.when || r.when(state))
              .map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className="atl-reply"
                  onClick={() => send({ kind: "reply", reply: r.id })}
                >
                  <Tx t={r.label} view={view} />
                </button>
              ))}
          </div>
        )}
      </>
    );
  }

  return (
    <section className="atl" aria-labelledby="atl-title">
      <div className="atl-wrap">
        <header className="atl-head">
          <div>
            <p className="atl-kicker">LUNAR MIND ATLAS · แผนที่จิตจันทรา</p>
            <h1 id="atl-title">
              <Tx t={UI.title} view={view} />
            </h1>
            <p className="atl-lede">
              <Tx t={UI.lede} view={view} />
            </p>
          </div>
          <div className="atl-view" role="group" aria-label={plain(UI.viewLabel, view)}>
            {(["th", "en", "both"] as View[]).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => onView(v)}>
                {UI.view[v].th}
              </button>
            ))}
          </div>
        </header>

        <div className="atl-stage">
          <div className="atl-roomwrap">
            <figure className="atl-room">
              <Room
                scene={scene}
                label={roomLabel}
                doorLabel={plain(UI.doorAria, view)}
                onDoor={() => send({ kind: "door" })}
                onMark={(m) => setPicked(m)}
                picked={picked?.id ?? null}
              />
            </figure>
            {picked ? (
              <p className="atl-caption" role="status">
                <b>
                  <Tx
                    t={state.landmarks.some((l) => l.id === picked.id) ? UI.thisPlace : UI.star}
                    view={view}
                    inline
                  />
                </b>
                <span>{picked.bi ? <Tx t={picked.bi} view={view} inline /> : picked.text}</span>
                <button
                  type="button"
                  className="atl-text-btn"
                  onClick={() => setPicked(null)}
                  aria-label={plain(UI.close, view)}
                >
                  ×
                </button>
              </p>
            ) : null}
          </div>
          <ul className="atl-mirror">
            {LAYERS.map((l) => (
              <li key={l} data-layer={l}>
                <b>
                  <Tx t={UI.layers[l]} view={view} inline />
                </b>
                <span>
                  <Tx t={words[l]} view={view} />
                </span>
                <small>
                  <Tx t={UI.channel[l]} view={view} />
                </small>
              </li>
            ))}
          </ul>

          <div className="atl-card" ref={cardRef} data-stage={state.stage}>
            <ol className="atl-path">
              {PATH.map((st) => (
                <li
                  key={st}
                  className={st === state.stage ? "on" : undefined}
                  aria-current={st === state.stage ? "step" : undefined}
                >
                  <Tx t={UI.path[st]} view={view} />
                </li>
              ))}
            </ol>
            {content}
            {!atDoor ? (
              <div className="atl-foot">
                {canSkip ? (
                  <button
                    type="button"
                    className="atl-text-btn"
                    onClick={() => send({ kind: "skip" })}
                  >
                    <Tx t={UI.skip} view={view} inline />
                  </button>
                ) : null}
                {state.stage === "rest" ? (
                  <button
                    type="button"
                    className="atl-text-btn"
                    onClick={() => send({ kind: "new-visit" })}
                  >
                    <Tx t={UI.newVisit} view={view} inline />
                  </button>
                ) : state.stage !== "arrive" ? (
                  <button
                    type="button"
                    className="atl-text-btn"
                    onClick={() => send({ kind: "rest" })}
                  >
                    <Tx t={UI.rest} view={view} inline />
                  </button>
                ) : null}
                {canLantern ? (
                  <button
                    type="button"
                    className="atl-lantern-btn"
                    onClick={() => send({ kind: "lantern" })}
                  >
                    <Tx t={UI.lantern} view={view} inline />
                  </button>
                ) : null}
                <button
                  type="button"
                  className="atl-door-btn"
                  onClick={() => send({ kind: "door" })}
                >
                  <Tx t={UI.door} view={view} inline />
                </button>
              </div>
            ) : null}
            <div className="atl-reset">
              {confirmReset ? (
                <>
                  <span>
                    <Tx t={UI.resetAsk} view={view} inline />
                  </span>
                  <button
                    type="button"
                    className="atl-text-btn"
                    onClick={() => {
                      setConfirmReset(false);
                      setTide(null);
                      setSitting([]);
                      setState(createAtlas());
                    }}
                  >
                    <Tx t={UI.resetYes} view={view} inline />
                  </button>
                  <button
                    type="button"
                    className="atl-text-btn"
                    onClick={() => setConfirmReset(false)}
                  >
                    <Tx t={UI.resetNo} view={view} inline />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="atl-text-btn"
                  onClick={() => setConfirmReset(true)}
                >
                  <Tx t={UI.reset} view={view} inline />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
