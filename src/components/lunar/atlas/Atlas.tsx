import { useEffect, useMemo, useRef, useState } from "react";
import { SIT_IDS, type SitId } from "@/lib/lunar/canon";
import { messages } from "@/lib/lunar/i18n";
import { load, remove, save } from "@/lib/lunar/storage";
import { ATLAS_KEY, createAtlas, normalizeAtlas, sayFor, step } from "@/lib/lunar/atlas/core";
import { doorLines, doorNote, isAsk } from "@/lib/lunar/atlas/guard";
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

/** Where the room is kept. save and clear report whether the browser really kept the change. */
export type AtlasStore = {
  load: () => unknown;
  save: (s: AtlasState) => boolean | void;
  clear?: () => boolean;
};

const LOCAL: AtlasStore = {
  load: () => load<unknown>(ATLAS_KEY, null),
  save: (s) => save(ATLAS_KEY, s),
  clear: () => remove(ATLAS_KEY),
};

type NoteKind = "saved" | "failed" | "cleared" | "clearFailed" | "imported" | "importBad";
/** Notes that stay a moment even when the next save succeeds. */
const STICKY: NoteKind[] = ["cleared", "imported", "importBad"];
const EXPORT_FORMAT = "lunar-mind-atlas/1";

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
  const [note, setNote] = useState<{ kind: NoteKind; at: number } | null>(null);
  const [pendingImport, setPendingImport] = useState<AtlasState | null>(null);
  const [outside, setOutside] = useState<{ files: string[]; scripts: string[] }>({
    files: [],
    scripts: [],
  });
  const skipSave = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef(false);
  const onStateRef = useRef(onState);
  onStateRef.current = onState;

  useEffect(() => {
    setState(normalizeAtlas(store.load()));
    setReady(true);
  }, [store]);

  // The privacy line names what this page really loads from other sites, read from the page.
  useEffect(() => {
    const host = (url: string) => {
      try {
        const h = new URL(url, location.href).host;
        return h === location.host ? "" : h;
      } catch {
        return "";
      }
    };
    const hosts = (sel: string, attr: "src" | "href") =>
      [...new Set([...document.querySelectorAll(sel)].map((n) => host(n.getAttribute(attr) ?? "")))]
        .filter(Boolean)
        .sort();
    const scripts = hosts("script[src]", "src");
    const files = [...new Set([...hosts("link[rel=stylesheet][href]", "href"), ...scripts])].sort();
    setOutside({ files, scripts });
  }, []);

  useEffect(() => {
    if (!ready) return;
    onStateRef.current?.(state);
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    const ok = store.save(state) !== false;
    const now = Date.now();
    setNote((n) =>
      !ok
        ? { kind: "failed", at: now }
        : n && STICKY.includes(n.kind) && now - n.at < 6000
          ? n
          : { kind: "saved", at: now },
    );
  }, [state, ready, store]);

  function exportRoom() {
    const data = JSON.stringify(
      { format: EXPORT_FORMAT, exported: new Date().toISOString(), atlas: state },
      null,
      2,
    );
    const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `lunar-mind-atlas-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function readImport(file: File) {
    let raw: unknown = null;
    if (file.size <= 1_000_000) {
      try {
        raw = JSON.parse(await file.text());
      } catch {
        raw = null;
      }
    }
    const inner =
      raw && typeof raw === "object" && "atlas" in raw ? (raw as { atlas: unknown }).atlas : raw;
    const real =
      !!inner && typeof inner === "object" && (inner as { v?: unknown }).v === "atlas.v1";
    if (!real) {
      setPendingImport(null);
      setNote({ kind: "importBad", at: Date.now() });
      return;
    }
    // The imported room starts at the arrival: its tide and choices are asked again, now.
    setPendingImport({ ...normalizeAtlas(inner), stage: "arrive", move: null, stageTurns: 0 });
  }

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
  const canSkip = !!move && !atDoor && !isAsk(move.id) && move.id !== "rest";
  const canLantern = !!move && !atDoor && !isAsk(move.id) && !LANTERN.has(move.id);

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
            <div className="atl-data">
              <p className="atl-save" role="status" aria-live="polite">
                {note ? (
                  <Tx
                    t={
                      note.kind === "saved"
                        ? UI.saved
                        : note.kind === "failed"
                          ? UI.saveFailed
                          : note.kind === "cleared"
                            ? UI.cleared
                            : note.kind === "clearFailed"
                              ? UI.clearFailed
                              : note.kind === "imported"
                                ? UI.imported
                                : UI.importBad
                    }
                    view={view}
                    inline
                  />
                ) : null}
              </p>
              <p className="atl-privacy">
                <Tx t={UI.privacy} view={view} inline />
                {outside.files.length ? (
                  <>
                    {" "}
                    <Tx
                      t={{
                        th: UI.loads.th.replace("{hosts}", outside.files.join(", ")),
                        en: UI.loads.en.replace("{hosts}", outside.files.join(", ")),
                      }}
                      view={view}
                      inline
                    />
                  </>
                ) : null}
                {outside.scripts.length ? (
                  <>
                    {" "}
                    <Tx
                      t={{
                        th: UI.scripts.th.replace("{hosts}", outside.scripts.join(", ")),
                        en: UI.scripts.en.replace("{hosts}", outside.scripts.join(", ")),
                      }}
                      view={view}
                      inline
                    />
                  </>
                ) : null}
              </p>
              {pendingImport ? (
                <div className="atl-reset">
                  <span>
                    <Tx
                      t={{
                        th: UI.importAsk.th
                          .replace("{marks}", String(pendingImport.marks.length))
                          .replace("{places}", String(pendingImport.landmarks.length)),
                        en: UI.importAsk.en
                          .replace("{marks}", String(pendingImport.marks.length))
                          .replace("{places}", String(pendingImport.landmarks.length)),
                      }}
                      view={view}
                      inline
                    />
                  </span>
                  <button
                    type="button"
                    className="atl-text-btn"
                    onClick={() => {
                      setTide(null);
                      setSitting([]);
                      setState(pendingImport);
                      setPendingImport(null);
                      setNote({ kind: "imported", at: Date.now() });
                    }}
                  >
                    <Tx t={UI.importYes} view={view} inline />
                  </button>
                  <button
                    type="button"
                    className="atl-text-btn"
                    onClick={() => setPendingImport(null)}
                  >
                    <Tx t={UI.importNo} view={view} inline />
                  </button>
                </div>
              ) : null}
              <div className="atl-reset">
                <button type="button" className="atl-text-btn" onClick={exportRoom}>
                  <Tx t={UI.exportBtn} view={view} inline />
                </button>
                <button
                  type="button"
                  className="atl-text-btn"
                  onClick={() => fileRef.current?.click()}
                >
                  <Tx t={UI.importBtn} view={view} inline />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) void readImport(f);
                  }}
                />
              </div>
            </div>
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
                      const ok = store.clear ? store.clear() : store.save(createAtlas()) !== false;
                      skipSave.current = ok;
                      setState(createAtlas());
                      setNote({ kind: ok ? "cleared" : "clearFailed", at: Date.now() });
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
