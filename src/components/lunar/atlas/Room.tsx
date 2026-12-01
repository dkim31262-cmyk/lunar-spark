import type { KeyboardEvent } from "react";
import type { LandmarkView, Scene, Spot } from "@/lib/lunar/atlas/scene";
import type { Focus, Mark } from "@/lib/lunar/atlas/types";

// Isometric cutaway: x runs down-right along the right wall, y runs down-left along the
// left wall, z is up. The back corner of the floor sits at O.
type Pt = [number, number];
const O: Pt = [320, 214];
const H = 5.2;
const P = (x: number, y: number, z = 0): Pt => [O[0] + (x - y) * 30, O[1] + (x + y) * 15 - z * 30];
const f = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const poly = (...ps: Pt[]) => ps.map(f).join(" ");

function mix(a: string, b: string, t: number): string {
  const k = Math.min(1, Math.max(0, t));
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa
    .map((v, i) =>
      Math.round(v + (pb[i] - v) * k)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

type BoxDims = [number, number, number, number, number, number];
function Box({
  d,
  top,
  fy,
  fx,
  stroke,
}: {
  d: BoxDims;
  top: string;
  fy: string;
  fx: string;
  stroke?: string;
}) {
  const [x0, x1, y0, y1, z0, z1] = d;
  const sw = stroke ? { stroke, strokeWidth: 0.6 } : {};
  return (
    <g>
      <polygon
        points={poly(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1))}
        fill={fy}
        {...sw}
      />
      <polygon
        points={poly(P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1))}
        fill={fx}
        {...sw}
      />
      <polygon
        points={poly(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1))}
        fill={top}
        {...sw}
      />
    </g>
  );
}

function arch(
  fixedAxis: "x" | "y",
  a0: number,
  a1: number,
  sill: number,
  spring: number,
  apex: number,
) {
  const at = (u: number, z: number) => (fixedAxis === "x" ? P(0, u, z) : P(u, 0, z));
  const mid = (a0 + a1) / 2;
  const zc = spring + 0.7 * (apex - spring);
  return `M${f(at(a0, sill))} L${f(at(a0, spring))} Q${f(at(a0, zc))} ${f(at(mid, apex))} Q${f(at(a1, zc))} ${f(at(a1, spring))} L${f(at(a1, sill))} Z`;
}

const WINDOW = arch("x", 4.8, 1.6, 1.35, 3.5, 4.7);
const DOOR = arch("y", 5.9, 7.3, 0, 3.3, 4.1);
const ROOM_OUTLINE = poly(P(0, 8, H), P(0, 0, H), P(8, 0, H), P(8, 0, 0), P(8, 8, 0), P(0, 8, 0));

function moonPath(cx: number, cy: number, r: number, frac: number) {
  const rx = Math.abs(1 - 2 * frac) * r;
  const sweep = frac > 0.5 ? 1 : 0;
  return `M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} A${rx.toFixed(2)},${r} 0 0 ${sweep} ${cx},${cy - r} Z`;
}

function wave(y0: number, amp: number, phase: number) {
  let d = "";
  for (let x = 136; x <= 320; x += 4) {
    const y = y0 + amp * Math.sin((x / 24) * Math.PI * 2 + phase);
    d += `${x === 136 ? "M" : "L"}${x},${y.toFixed(1)} `;
  }
  return d;
}

type Place = {
  at: [number, number, number];
  stand: [number, number, number];
  facing: "left" | "back" | "front";
};
const SPOTS: Record<Spot, Place> = {
  bench: { at: [0.62, 3.35, 0.74], stand: [1.55, 3.4, 0], facing: "left" },
  chair: { at: [4.9, 3.6, 0.55], stand: [5.2, 4.5, 0], facing: "left" },
  desk: { at: [2.55, 1.75, 0.58], stand: [2.55, 1.75, 0], facing: "back" },
  wall: { at: [2.8, 2.6, 0], stand: [2.8, 2.6, 0], facing: "back" },
  nook: { at: [1.35, 5.9, 0], stand: [1.35, 5.9, 0], facing: "left" },
  door: { at: [6.6, 1.5, 0], stand: [6.6, 1.5, 0], facing: "back" },
  center: { at: [4.4, 5.0, 0], stand: [4.4, 5.0, 0], facing: "front" },
  lantern: { at: [5.0, 6.2, 0], stand: [5.0, 6.2, 0], facing: "front" },
};

// Holes keep to the open floor at the front right, shadows to the front left.
const HOLE_AT: [number, number][] = [
  [7.25, 3.7],
  [7.2, 5.55],
  [6.9, 7.35],
];
const SHADOW_AT: [number, number][] = [
  [2.0, 6.8],
  [4.6, 7.5],
  [1.6, 5.0],
];

function landmarkAt(v: LandmarkView): [number, number] {
  const slots = v.kind === "hole" ? HOLE_AT : SHADOW_AT;
  const [x, y] = slots[v.index % slots.length];
  const round = Math.floor(v.index / slots.length);
  return [x + round * 0.3, y - round * 0.3];
}

const ORB: Record<Focus | "none", [number, number, number]> = {
  window: [0.5, 2.5, 3.0],
  lamp: [5.5, 3.0, 3.6],
  desk: [2.4, 1.2, 2.6],
  wall: [3.0, 0.4, 4.4],
  seam: [0.5, 6.3, 3.9],
  cushion: [1.3, 3.0, 1.8],
  door: [6.6, 0.8, 2.5],
  plant: [1.4, 6.5, 1.9],
  lantern: [5.2, 6.0, 2.2],
  none: [4.5, 4.6, 2.8],
};

function Lantern({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}>
      {lit ? <circle r="24" cy="-8" fill="url(#atl-halo)" opacity="0.95" /> : null}
      <path d="M-4,-17 Q0,-23 4,-17" fill="none" stroke="#c8a35c" strokeWidth="1.2" />
      <rect x="-5" y="-17" width="10" height="3" rx="1" fill="#2b2318" />
      <rect
        x="-4.5"
        y="-14"
        width="9"
        height="11"
        rx="2"
        fill={lit ? "#ffe2b0" : "#3a3a44"}
        stroke="#c8a35c"
        strokeWidth="0.8"
      />
      {lit ? <circle cy="-8.5" r="2.2" fill="#fff6e0" /> : null}
      <rect x="-6" y="-3" width="12" height="3" rx="1" fill="#2b2318" />
    </g>
  );
}

function Hole({ v, c }: { v: LandmarkView; c: Pt }) {
  const [cx, cy] = c;
  const ladder = [0, 1, 2, 3, 4];
  return (
    <g>
      <ellipse
        cx={cx}
        cy={cy}
        rx="27"
        ry="13.5"
        fill="#04060c"
        stroke="#3a4660"
        strokeWidth="1.4"
      />
      <ellipse cx={cx} cy={cy + 2.5} rx="21" ry="9.5" fill="#000" />
      {v.verdict === "shelter" ? (
        <g>
          <ellipse cx={cx} cy={cy + 2} rx="20" ry="9" fill="url(#atl-pitglow)" />
          <ellipse cx={cx - 5} cy={cy + 4} rx="7" ry="3" fill="#3a427a" />
          <line
            x1={cx + 6}
            y1={cy + 6}
            x2={cx + 10}
            y2={cy - 20}
            stroke="#c8a35c"
            strokeWidth="1.3"
          />
          <line
            x1={cx + 13}
            y1={cy + 6}
            x2={cx + 17}
            y2={cy - 20}
            stroke="#c8a35c"
            strokeWidth="1.3"
          />
          {ladder.map((k) => (
            <line
              key={k}
              x1={cx + 6.6 + k * 0.7}
              y1={cy + 2 - k * 5}
              x2={cx + 13.6 + k * 0.7}
              y2={cy + 2 - k * 5}
              stroke="#c8a35c"
              strokeWidth="1"
            />
          ))}
        </g>
      ) : null}
      {v.verdict === "close" ? (
        <g>
          {[
            [-31, 0],
            [31, 0],
            [0, 16],
            [-18, 12],
            [18, 12],
          ].map(([dx, dy]) => (
            <line
              key={`${dx},${dy}`}
              x1={cx + dx}
              y1={cy + dy}
              x2={cx + dx}
              y2={cy + dy - 11}
              stroke="#8a7650"
              strokeWidth="1.6"
            />
          ))}
          <ellipse
            cx={cx}
            cy={cy - 8}
            rx="31"
            ry="15.5"
            fill="none"
            stroke="#c8a35c"
            strokeWidth="1.1"
          />
          <polygon
            points={`${cx + 36},${cy + 4} ${cx + 48},${cy - 2} ${cx + 44},${cy - 26} ${cx + 32},${cy - 20}`}
            fill="#5a4330"
            stroke="#c8a35c"
            strokeOpacity="0.5"
          />
        </g>
      ) : null}
      {v.verdict !== "shelter" ? (
        <Lantern x={cx - 31} y={cy - 2} lit={v.lit || v.verdict !== "unlit"} />
      ) : null}
      {v.lit ? (
        <ellipse cx={cx} cy={cy} rx="44" ry="22" fill="url(#atl-halo)" opacity="0.55" />
      ) : null}
    </g>
  );
}

function Shadow({ v, c }: { v: LandmarkView; c: Pt }) {
  const [cx, cy] = c;
  const d = `M${cx - 46},${cy} C${cx - 44},${cy - 16} ${cx - 10},${cy - 22} ${cx + 8},${cy - 18} C${cx + 30},${cy - 16} ${cx + 48},${cy - 8} ${cx + 44},${cy + 4} C${cx + 40},${cy + 16} ${cx + 6},${cy + 22} ${cx - 14},${cy + 18} C${cx - 34},${cy + 14} ${cx - 48},${cy + 10} ${cx - 46},${cy} Z`;
  const toward = P(4.6, 5.0, 0);
  return (
    <g>
      <path d={d} fill="#000" opacity="0.42" />
      {v.verdict === "shade" ? (
        <g>
          <path d={d} fill="#1f5a5a" opacity="0.45" />
          {[
            [-22, -4],
            [-6, 6],
            [12, -8],
            [26, 3],
          ].map(([dx, dy]) => (
            <ellipse
              key={`${dx},${dy}`}
              cx={cx + dx}
              cy={cy + dy}
              rx="5"
              ry="2.4"
              fill="#bfe3d4"
              opacity="0.28"
            />
          ))}
          <ellipse
            cx={cx - 2}
            cy={cy + 1}
            rx="9"
            ry="4"
            fill="#2c3360"
            stroke="#c8a35c"
            strokeOpacity="0.4"
          />
        </g>
      ) : null}
      {v.verdict === "step-out"
        ? [0.42, 0.6, 0.78].map((t) => {
            const x = cx + (toward[0] - cx) * t;
            const y = cy + (toward[1] - cy) * t;
            return (
              <g key={t}>
                <ellipse cx={x} cy={y} rx="14" ry="7" fill="url(#atl-halo)" />
                <ellipse cx={x} cy={y} rx="6" ry="3" fill="#efdca6" opacity="0.85" />
              </g>
            );
          })
        : null}
      {v.verdict !== "shade" && v.verdict !== "step-out" ? (
        <Lantern x={cx + 44} y={cy - 6} lit={v.lit || v.verdict !== "unlit"} />
      ) : null}
      {v.lit ? (
        <ellipse cx={cx} cy={cy} rx="54" ry="26" fill="url(#atl-halo)" opacity="0.5" />
      ) : null}
    </g>
  );
}

const BODY = "#b9a7e6";
const LEGS = "#3c355f";
const HEAD = "#efe3c8";

function Figure({
  pose,
  lift,
  facing,
}: {
  pose: Scene["pose"];
  lift: number;
  facing: "left" | "back" | "front";
}) {
  const slump = 1 - lift;
  const flip = facing === "left" ? -1 : 1;
  if (pose === "rest") {
    return (
      <g transform="rotate(-26.6)">
        <rect x={-30} y={-11} width={40} height={11} rx={5.5} fill={BODY} />
        <rect x={8} y={-8} width={26} height={8} rx={4} fill={LEGS} />
        <circle cx={-36} cy={-7} r={7.5} fill={HEAD} />
      </g>
    );
  }
  if (pose === "curl") {
    return (
      <g transform={`scale(${flip},1)`}>
        <path d="M-8,0 C-10,-14 -6,-26 2,-30 L10,-26 C8,-16 8,-6 8,0 Z" fill={BODY} />
        <ellipse cx={12} cy={-10} rx={7} ry={11} fill={LEGS} />
        <circle cx={8} cy={-29} r={7.5} fill={HEAD} />
        <path
          d="M2,-19 Q14,-17 16,-6"
          stroke={BODY}
          strokeWidth={4.5}
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (pose === "sit") {
    const back = facing === "back";
    return (
      <g transform={`scale(${flip},1)`}>
        {back ? null : (
          <>
            <rect x={-2} y={-7} width={20} height={7} rx={3.5} fill={LEGS} />
            <rect x={13} y={-3} width={6} height={22} rx={3} fill={LEGS} />
          </>
        )}
        <rect
          className="atl-breathe"
          x={-9}
          y={-30 + slump * 5}
          width={18}
          height={30 - slump * 5}
          rx={8}
          fill={BODY}
        />
        <circle cx={back ? 0 : slump * 4} cy={-38 + slump * 8} r={8} fill={HEAD} />
      </g>
    );
  }
  return (
    <g>
      <rect x={-6} y={-21} width={5} height={21} rx={2.5} fill={LEGS} />
      <rect x={1} y={-21} width={5} height={21} rx={2.5} fill={LEGS} />
      <rect
        className="atl-breathe"
        x={-9}
        y={-47 + slump * 4}
        width={18}
        height={28 - slump * 4}
        rx={8}
        fill={BODY}
      />
      <circle cx={slump * 3 * flip} cy={-55 + slump * 6} r={8} fill={HEAD} />
    </g>
  );
}

function press(e: KeyboardEvent, run: () => void) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    run();
  }
}

export function Room({
  scene,
  label,
  doorLabel,
  onDoor,
  onMark,
  picked,
}: {
  scene: Scene;
  label: string;
  doorLabel: string;
  onDoor: () => void;
  onMark: (mark: Mark) => void;
  picked: string | null;
}) {
  const night = scene.night ? 0.38 : 0;
  const warm = scene.lamp;
  const shade = (c: string) => mix(c, "#060a14", night);
  const leftWall = shade(mix("#16223a", "#3b2c2b", warm * 0.55));
  const rightWall = shade(mix("#111b2e", "#302423", warm * 0.55));
  const floor = shade(mix("#1a2234", "#3a2e29", warm * 0.6));
  const horizon = scene.sea > 0 ? 194 : scene.sea < 0 ? 224 : 206;
  const moonFrac = scene.moon;
  const lampAt = P(6.1, 2.4, 3.45);
  const litView = scene.landmarks.find((l) => l.lit);
  const litAt = litView ? landmarkAt(litView) : null;
  const spot = SPOTS[scene.spot];
  let place = scene.pose === "stand" ? spot.stand : spot.at;
  if (scene.spot === "lantern" && litAt && litView) {
    place =
      litView.kind === "hole"
        ? [litAt[0] - 1.0, litAt[1] - 0.3, 0]
        : [litAt[0] + 1.1, litAt[1] - 0.5, 0];
  }
  const seat = scene.pose === "rest" ? P(0.55, 3.3, 0.74) : P(...place);
  const floorUnder = scene.pose === "rest" ? P(0.55, 3.3, 0) : P(place[0], place[1], 0);
  const orb =
    scene.lit === "lantern" && litAt ? P(litAt[0], litAt[1], 1.7) : P(...ORB[scene.lit ?? "none"]);
  const starPts = scene.stars.map((s) => P(0.5 + 4.9 * s.u, 0, 4.95 - 2.4 * s.v));
  const tc = P(0.95, 6.88, 0.62);
  const lit = scene.lit;

  return (
    <svg viewBox="0 0 640 500" role="group" aria-label={label} className="atl-svg">
      <defs>
        <linearGradient id="atl-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={scene.night ? "#050b1c" : "#0a1631"} />
          <stop offset="1" stopColor={scene.night ? "#12223d" : "#22395c"} />
        </linearGradient>
        <linearGradient id="atl-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d4363" />
          <stop offset="1" stopColor="#0b1b2e" />
        </linearGradient>
        <linearGradient id="atl-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d8e2ee" stopOpacity="0.85" />
          <stop offset="1" stopColor="#d8e2ee" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id="atl-moonglow">
          <stop offset="0" stopColor="#f6efd9" stopOpacity="0.7" />
          <stop offset="1" stopColor="#f6efd9" stopOpacity="0" />
        </radialGradient>
        <radialGradient
          id="atl-lamplight"
          gradientUnits="userSpaceOnUse"
          cx={lampAt[0]}
          cy={lampAt[1]}
          r="300"
        >
          <stop offset="0" stopColor="#f6c478" stopOpacity="0.42" />
          <stop offset="0.45" stopColor="#f6c478" stopOpacity="0.12" />
          <stop offset="1" stopColor="#f6c478" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="atl-halo">
          <stop offset="0" stopColor="#efdca6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#efdca6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="atl-orbglow">
          <stop offset="0" stopColor="#ffd9ae" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#d89472" stopOpacity="0.35" />
          <stop offset="1" stopColor="#d89472" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="atl-pitglow">
          <stop offset="0" stopColor="#f6c478" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f6c478" stopOpacity="0.05" />
        </radialGradient>
        <radialGradient id="atl-fog">
          <stop offset="0" stopColor="#d4dfec" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d4dfec" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="atl-vignette" cx="0.5" cy="0.52" r="0.62">
          <stop offset="0.55" stopColor="#05080d" stopOpacity="0" />
          <stop offset="1" stopColor="#05080d" stopOpacity="0.75" />
        </radialGradient>
        <linearGradient id="atl-doorlight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe6bd" />
          <stop offset="1" stopColor="#f0b56a" />
        </linearGradient>
        <clipPath id="atl-window">
          <path d={WINDOW} />
        </clipPath>
        <clipPath id="atl-room">
          <polygon points={ROOM_OUTLINE} />
        </clipPath>
      </defs>

      <ellipse cx="320" cy="470" rx="262" ry="20" fill="#000" opacity="0.38" />

      {/* walls */}
      <polygon points={poly(P(0, 0, 0), P(0, 8, 0), P(0, 8, H), P(0, 0, H))} fill={leftWall} />
      <polygon points={poly(P(0, 0, 0), P(8, 0, 0), P(8, 0, H), P(0, 0, H))} fill={rightWall} />
      <line
        x1={P(0, 0, 0.14)[0]}
        y1={P(0, 0, 0.14)[1]}
        x2={P(0, 8, 0.14)[0]}
        y2={P(0, 8, 0.14)[1]}
        stroke="#c8a35c"
        strokeOpacity="0.22"
      />
      <line
        x1={P(0, 0, 0.14)[0]}
        y1={P(0, 0, 0.14)[1]}
        x2={P(8, 0, 0.14)[0]}
        y2={P(8, 0, 0.14)[1]}
        stroke="#c8a35c"
        strokeOpacity="0.22"
      />

      {/* window: the sea (heart) and the moon (spirit) */}
      <g clipPath="url(#atl-window)">
        <rect x="150" y="96" width="150" height="170" fill="url(#atl-sky)" />
        {[
          [190, 128],
          [206, 162],
          [258, 116],
          [262, 172],
          [186, 182],
          [226, 104],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" fill="#e8eefc" opacity="0.75" />
        ))}
        <circle
          cx="238"
          cy="146"
          r="36"
          fill="url(#atl-moonglow)"
          opacity={0.35 + 0.55 * moonFrac}
        />
        <circle
          cx="238"
          cy="146"
          r="13"
          fill="#0e1a33"
          stroke="#8ca7bf"
          strokeOpacity="0.3"
          strokeWidth="0.8"
        />
        <path d={moonPath(238, 146, 13, moonFrac)} fill="#f3ecd8" />
        <g
          className={scene.breath ? "atl-sea atl-breath" : "atl-sea"}
          style={{ transform: "translateY(0px)" }}
        >
          <rect x="140" y={horizon} width="170" height="80" fill="url(#atl-sea)" />
          <g className="atl-waves">
            {[0, 1, 2].map((k) => (
              <path
                key={k}
                d={wave(horizon + 5 + k * 9, (1 + 3 * scene.chop) * (1 - k * 0.2), k * 1.7)}
                fill="none"
                stroke="#8ca7bf"
                strokeOpacity={0.55 - k * 0.12}
                strokeWidth="1.2"
              />
            ))}
          </g>
        </g>
        {scene.sea < 0 ? (
          <g>
            <rect x="140" y="234" width="170" height="40" fill="#a08960" />
            <line x1="140" y1="234" x2="310" y2="234" stroke="#d9c49a" strokeOpacity="0.6" />
          </g>
        ) : null}
        {scene.mist ? (
          <rect
            x="140"
            y={horizon - 16}
            width="170"
            height="90"
            fill="url(#atl-mist)"
            opacity="0.55"
          />
        ) : null}
      </g>
      {lit === "window" ? (
        <path d={WINDOW} fill="none" stroke="#f3d58f" strokeWidth="7" opacity="0.35" />
      ) : null}
      <path d={WINDOW} fill="none" stroke="#c8a35c" strokeWidth="3" />
      <line
        x1={P(0, 3.2, 1.35)[0]}
        y1={P(0, 3.2, 1.35)[1]}
        x2={P(0, 3.2, 4.7)[0]}
        y2={P(0, 3.2, 4.7)[1]}
        stroke="#c8a35c"
        strokeWidth="1.6"
      />
      <line
        x1={P(0, 4.8, 2.55)[0]}
        y1={P(0, 4.8, 2.55)[1]}
        x2={P(0, 1.6, 2.55)[0]}
        y2={P(0, 1.6, 2.55)[1]}
        stroke="#c8a35c"
        strokeWidth="1.4"
      />
      <Box d={[0, 0.3, 1.45, 4.95, 1.22, 1.35]} top="#3b2f22" fy="#2a2119" fx="#33281d" />

      {/* right wall: the soul's stars and gold seams */}
      {lit === "wall" ? (
        <ellipse
          cx={P(2.9, 0, 3.75)[0]}
          cy={P(2.9, 0, 3.75)[1]}
          rx="100"
          ry="56"
          fill="url(#atl-halo)"
          opacity="0.7"
        />
      ) : null}
      {starPts.length > 1 ? (
        <polyline
          points={starPts.map(f).join(" ")}
          fill="none"
          stroke="#c8a35c"
          strokeOpacity="0.38"
          strokeWidth="0.9"
          strokeDasharray="2 3"
        />
      ) : null}
      {scene.stars.map((s, i) => {
        const [x, y] = starPts[i];
        const r = 3.2 * s.r + 2;
        const color = s.gold ? "#efdca6" : "#cfd8e2";
        const on = picked === s.id;
        return (
          <g
            key={s.id}
            role="button"
            tabIndex={0}
            aria-label={s.mark.bi ? `${s.mark.bi.th} / ${s.mark.bi.en}` : s.mark.text}
            className="atl-hit"
            transform={`translate(${x.toFixed(1)},${y.toFixed(1)})`}
            onClick={() => onMark(s.mark)}
            onKeyDown={(e) => press(e, () => onMark(s.mark))}
          >
            <circle r={r * 2.4} fill={color} opacity={on ? 0.32 : 0.12} />
            <path
              d={`M0,${-r} L${r * 0.28},${-r * 0.28} L${r},0 L${r * 0.28},${r * 0.28} L0,${r} L${-r * 0.28},${r * 0.28} L${-r},0 L${-r * 0.28},${-r * 0.28} Z`}
              fill={color}
            />
            <circle r="12" fill="transparent" />
          </g>
        );
      })}
      {lit === "seam" ? (
        <ellipse
          cx={P(0, 6.5, 3.4)[0]}
          cy={P(0, 6.5, 3.4)[1]}
          rx="46"
          ry="74"
          fill="url(#atl-halo)"
          opacity="0.8"
        />
      ) : null}
      {scene.seams.map((seam) => {
        const pts = seam.points.map(([u, v]) => P(0, 5.35 + 2.3 * u, 4.6 - 2.4 * v));
        const d = pts.map(f).join(" ");
        const on = picked === seam.id;
        return (
          <g
            key={seam.id}
            role="button"
            tabIndex={0}
            aria-label={seam.mark.text}
            className="atl-hit"
            onClick={() => onMark(seam.mark)}
            onKeyDown={(e) => press(e, () => onMark(seam.mark))}
          >
            <polyline
              points={d}
              fill="none"
              stroke="#e8c26e"
              strokeOpacity={on ? 0.45 : 0.22}
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={d}
              fill="none"
              stroke="#f0cf7e"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline points={d} fill="none" stroke="transparent" strokeWidth="16" />
          </g>
        );
      })}
      {scene.hairline ? (
        <polyline
          points={poly(
            P(0, 6.3, 4.2),
            P(0, 6.5, 3.7),
            P(0, 6.2, 3.2),
            P(0, 6.45, 2.7),
            P(0, 6.3, 2.3),
          )}
          fill="none"
          stroke="#9fb0c2"
          strokeOpacity="0.7"
          strokeWidth="0.9"
        />
      ) : null}

      {/* the human door (guard) */}
      <g
        role="button"
        tabIndex={0}
        aria-label={doorLabel}
        className="atl-hit"
        onClick={onDoor}
        onKeyDown={(e) => press(e, onDoor)}
      >
        {scene.door === "glow" || lit === "door" ? (
          <path d={DOOR} fill="none" stroke="#f0c987" strokeWidth="9" className="atl-door-pulse" />
        ) : null}
        <path d={DOOR} fill={scene.door === "open" ? "url(#atl-doorlight)" : "#22170f"} />
        {scene.door === "open" ? (
          <polygon
            points={poly(P(7.3, 0, 0), P(7.3, 1.25, 0), P(7.3, 1.25, 3.3), P(7.3, 0, 3.3))}
            fill="#22170f"
            stroke="#c8a35c"
            strokeWidth="1"
          />
        ) : (
          <>
            <line
              x1={P(6.6, 0, 0.25)[0]}
              y1={P(6.6, 0, 0.25)[1]}
              x2={P(6.6, 0, 3.7)[0]}
              y2={P(6.6, 0, 3.7)[1]}
              stroke="#c8a35c"
              strokeOpacity="0.4"
            />
            <circle cx={P(7.05, 0, 1.6)[0]} cy={P(7.05, 0, 1.6)[1]} r="2.3" fill="#efdca6" />
          </>
        )}
        <path d={DOOR} fill="none" stroke="#c8a35c" strokeWidth="2.4" />
      </g>

      {/* floor */}
      <polygon points={poly(P(0, 0, 0), P(8, 0, 0), P(8, 8, 0), P(0, 8, 0))} fill={floor} />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line
          key={i}
          x1={P(0, i, 0)[0]}
          y1={P(0, i, 0)[1]}
          x2={P(8, i, 0)[0]}
          y2={P(8, i, 0)[1]}
          stroke="#000"
          strokeOpacity="0.16"
        />
      ))}
      <polygon
        points={poly(P(2.9, 2.9, 0), P(6.6, 2.9, 0), P(6.6, 6.6, 0), P(2.9, 6.6, 0))}
        fill={shade("#1f2a42")}
        stroke="#c8a35c"
        strokeOpacity="0.5"
      />
      <polygon
        points={poly(P(3.3, 3.3, 0), P(6.2, 3.3, 0), P(6.2, 6.2, 0), P(3.3, 6.2, 0))}
        fill="none"
        stroke="#c8a35c"
        strokeOpacity="0.22"
      />
      <polygon
        points={poly(P(1.1, 2.0, 0), P(1.1, 4.6, 0), P(3.2, 5.6, 0), P(3.2, 3.0, 0))}
        fill="#d8e4ff"
        opacity={0.04 + 0.1 * moonFrac}
      />
      {scene.door === "open" ? (
        <polygon
          points={poly(P(5.9, 0.02, 0), P(7.3, 0.02, 0), P(7.9, 2.6, 0), P(5.5, 2.6, 0))}
          fill="#f4c98a"
          opacity="0.28"
        />
      ) : null}

      {/* holes and shadows (the Lantern): lit and named by the person, never filled */}
      {scene.landmarks.map((v) => {
        const at = landmarkAt(v);
        const c = P(at[0], at[1], 0);
        const pseudo: Mark = { id: v.id, kind: "line", text: v.bi.en, bi: v.bi, turn: 0 };
        return (
          <g
            key={v.id}
            role="button"
            tabIndex={0}
            aria-label={`${v.bi.th} / ${v.bi.en}`}
            className="atl-hit"
            onClick={() => onMark(pseudo)}
            onKeyDown={(e) => press(e, () => onMark(pseudo))}
          >
            <g transform={`translate(${c[0]},${c[1]}) scale(0.8) translate(${-c[0]},${-c[1]})`}>
              {v.kind === "hole" ? <Hole v={v} c={c} /> : <Shadow v={v} c={c} />}
            </g>
            <ellipse cx={c[0]} cy={c[1]} rx="40" ry="20" fill="transparent" />
            {picked === v.id ? (
              <ellipse
                cx={c[0]}
                cy={c[1]}
                rx="50"
                ry="25"
                fill="none"
                stroke="#efdca6"
                strokeOpacity="0.7"
              />
            ) : null}
          </g>
        );
      })}

      {/* the desk (mind): what happened on the left tray, what was guessed on the right */}
      {lit === "desk" ? (
        <ellipse
          cx={P(2.4, 0.55, 1.6)[0]}
          cy={P(2.4, 0.55, 1.6)[1]}
          rx="62"
          ry="24"
          fill="url(#atl-halo)"
        />
      ) : null}
      <Box d={[1.24, 1.38, 0.92, 1.06, 0, 1.42]} top="#2b2016" fy="#2b2016" fx="#33261a" />
      <Box d={[3.42, 3.56, 0.92, 1.06, 0, 1.42]} top="#2b2016" fy="#2b2016" fx="#33261a" />
      <polygon
        points={poly(P(1.6, 1.1, 1.1), P(3.2, 1.1, 1.1), P(3.2, 1.1, 1.42), P(1.6, 1.1, 1.42))}
        fill="#352619"
      />
      <circle cx={P(2.4, 1.1, 1.26)[0]} cy={P(2.4, 1.1, 1.26)[1]} r="1.6" fill="#c8a35c" />
      <Box d={[1.2, 3.6, 0, 1.1, 1.42, 1.58]} top={shade("#4a3828")} fy="#3a2c20" fx="#31251b" />
      <Box d={[1.45, 2.3, 0.18, 0.92, 1.58, 1.72]} top="#1d1712" fy="#8f7244" fx="#a3834f" />
      {Array.from({ length: scene.facts }, (_, i) => (
        <Box
          key={`f${i}`}
          d={[1.52 + i * 0.02, 2.2, 0.26, 0.84, 1.6 + i * 0.03, 1.62 + i * 0.03]}
          top="#f1ead8"
          fy="#d8cfba"
          fx="#e3dac4"
        />
      ))}
      <Box d={[2.5, 3.35, 0.18, 0.92, 1.58, 1.72]} top="#1d1712" fy="#6e7f92" fx="#7f90a3" />
      {Array.from({ length: scene.guesses }, (_, i) => (
        <Box
          key={`g${i}`}
          d={[2.57 + i * 0.02, 3.25, 0.26, 0.84, 1.6 + i * 0.03, 1.62 + i * 0.03]}
          top="#b8c8dc"
          fy="#94a6bb"
          fx="#a5b6ca"
        />
      ))}
      <Box d={[2.25, 2.85, 1.45, 2.05, 0, 0.58]} top="#3a427a" fy="#2b2016" fx="#33261a" />

      {/* the window seat (rest) */}
      {lit === "cushion" ? (
        <ellipse
          cx={P(0.5, 3.2, 0.7)[0]}
          cy={P(0.5, 3.2, 0.7)[1]}
          rx="58"
          ry="26"
          fill="url(#atl-halo)"
        />
      ) : null}
      <Box d={[0, 1.05, 1.5, 4.95, 0, 0.62]} top="#3a2d22" fy="#241c16" fx="#2f241b" />
      <Box
        d={[0.05, 1.0, 1.6, 4.85, 0.62, 0.74]}
        top={shade("#3a427a")}
        fy="#2c3360"
        fx="#323a6c"
      />

      {/* the lamp (heart): its warmth is the sense of being heard */}
      <g opacity={0.9}>
        <ellipse cx={P(6.1, 2.4, 0)[0]} cy={P(6.1, 2.4, 0)[1]} rx="9" ry="4.5" fill="#2b2318" />
        <line
          x1={P(6.1, 2.4, 0)[0]}
          y1={P(6.1, 2.4, 0)[1]}
          x2={lampAt[0]}
          y2={lampAt[1]}
          stroke="#8a7650"
          strokeWidth="2"
        />
      </g>
      <circle
        cx={lampAt[0]}
        cy={lampAt[1]}
        r={lit === "lamp" ? 74 : 56}
        fill="url(#atl-halo)"
        opacity={0.25 + warm * 0.7}
      />
      <polygon
        points={`${lampAt[0] - 9},${lampAt[1] - 9} ${lampAt[0] + 9},${lampAt[1] - 9} ${lampAt[0] + 14},${lampAt[1] + 9} ${lampAt[0] - 14},${lampAt[1] + 9}`}
        fill={mix("#6b5a3e", "#f3d9a4", warm)}
        stroke="#c8a35c"
        strokeWidth="0.8"
      />

      {/* the pouf by the lamp (relate) */}
      {(() => {
        const c = P(4.9, 3.6, 0);
        return (
          <g>
            <path
              d={`M${c[0] - 22},${c[1]} L${c[0] - 22},${c[1] - 16.5} A22,11 0 0 1 ${c[0] + 22},${c[1] - 16.5} L${c[0] + 22},${c[1]} A22,11 0 0 1 ${c[0] - 22},${c[1]} Z`}
              fill={shade("#4a2f40")}
            />
            <ellipse
              cx={c[0]}
              cy={c[1] - 16.5}
              rx="22"
              ry="11"
              fill={shade("#6a4458")}
              stroke="#c8a35c"
              strokeOpacity="0.4"
            />
          </g>
        );
      })()}

      {/* the plant (soul continuity) */}
      <Box d={[0.62, 1.28, 6.55, 7.21, 0, 0.62]} top="#2a1d16" fy="#8a5240" fx="#9c5f48" />
      {scene.plant >= 1 ? (
        <g>
          <line
            x1={tc[0]}
            y1={tc[1]}
            x2={tc[0]}
            y2={tc[1] - [0, 10, 22, 36, 42][scene.plant]}
            stroke="#4c7360"
            strokeWidth="1.6"
          />
          {[
            [-5, -8, -35],
            [5, -9, 35],
            [-7, -18, -30],
            [7, -20, 30],
            [-8, -30, -25],
            [8, -33, 25],
          ]
            .slice(0, [0, 2, 4, 6, 6][scene.plant])
            .map(([dx, dy, rot], i) => (
              <ellipse
                key={i}
                cx={tc[0] + dx}
                cy={tc[1] + dy}
                rx={scene.plant >= 3 ? 7 : 5}
                ry={scene.plant >= 3 ? 3.2 : 2.4}
                fill={i % 2 ? "#6f9a7a" : "#5a8468"}
                transform={`rotate(${rot} ${tc[0] + dx} ${tc[1] + dy})`}
              />
            ))}
          {scene.plant >= 4 ? (
            <g transform={`translate(${tc[0]},${tc[1] - 44})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse
                  key={a}
                  cx="0"
                  cy="-4"
                  rx="2.6"
                  ry="4.6"
                  fill="#f1ead8"
                  transform={`rotate(${a})`}
                />
              ))}
              <circle r="2" fill="#e6c070" />
            </g>
          ) : null}
        </g>
      ) : null}

      {/* lamp light over the room */}
      <rect
        x="0"
        y="0"
        width="640"
        height="500"
        fill="url(#atl-lamplight)"
        opacity={warm * 0.95}
        clipPath="url(#atl-room)"
      />

      {/* the figure: posture is the fold of all four layers */}
      <g
        className="atl-figure"
        style={{ transform: `translate(${seat[0].toFixed(1)}px, ${seat[1].toFixed(1)}px)` }}
      >
        <ellipse
          cx={floorUnder[0] - seat[0]}
          cy={floorUnder[1] - seat[1]}
          rx="15"
          ry="4.5"
          fill="#000"
          opacity="0.32"
        />
        <Figure pose={scene.pose} lift={scene.lift} facing={spot.facing} />
      </g>

      {/* Luna */}
      <g
        className="atl-orb"
        style={{ transform: `translate(${orb[0].toFixed(1)}px, ${orb[1].toFixed(1)}px)` }}
      >
        <g className="atl-orb-bob">
          <circle r="26" fill="url(#atl-orbglow)" />
          <circle r="5" fill="#ffe2bd" />
          <circle r="2.2" fill="#fff7ea" />
        </g>
      </g>

      {/* fog (mind) */}
      <g opacity={scene.fog} className="atl-fade" clipPath="url(#atl-room)">
        <ellipse cx="250" cy="300" rx="230" ry="90" fill="url(#atl-fog)" />
        <ellipse cx="430" cy="250" rx="200" ry="80" fill="url(#atl-fog)" />
        <ellipse cx="330" cy="390" rx="240" ry="70" fill="url(#atl-fog)" />
      </g>

      {/* tide pressure and heaviness, never full dark */}
      <rect
        x="0"
        y="0"
        width="640"
        height="500"
        fill="url(#atl-vignette)"
        opacity={scene.sea > 0 ? 1 : 0}
        className="atl-fade"
      />
      <rect
        x="0"
        y="0"
        width="640"
        height="500"
        fill="#10182a"
        opacity={scene.sea < 0 ? 0.22 : 0}
        className="atl-fade"
      />

      {/* wall caps and the cut edges of the dollhouse */}
      <polygon
        points={poly(
          P(0, 8, H),
          P(0, 0, H),
          P(8, 0, H),
          P(8, -0.28, H),
          P(-0.28, -0.28, H),
          P(-0.28, 8, H),
        )}
        fill="#2a3550"
      />
      <polygon
        points={poly(P(-0.28, 8, 0), P(0, 8, 0), P(0, 8, H), P(-0.28, 8, H))}
        fill="#1c2638"
      />
      <polygon
        points={poly(P(8, -0.28, 0), P(8, 0, 0), P(8, 0, H), P(8, -0.28, H))}
        fill="#182235"
      />
      <polygon
        points={poly(P(-0.28, 8, 0), P(8, 8, 0), P(8, 8, -0.3), P(-0.28, 8, -0.3))}
        fill="#121a2a"
      />
      <polygon
        points={poly(P(8, -0.28, 0), P(8, 8, 0), P(8, 8, -0.3), P(8, -0.28, -0.3))}
        fill="#0f1624"
      />
      <polyline
        points={poly(P(-0.28, 8, H), P(-0.28, -0.28, H), P(8, -0.28, H))}
        fill="none"
        stroke="#c8a35c"
        strokeOpacity="0.35"
      />
    </svg>
  );
}
