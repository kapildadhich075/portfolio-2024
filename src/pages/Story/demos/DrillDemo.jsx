import { useEffect, useRef, useState } from "react";
import { Demo } from "./Demo";

const START = [{ x: 14, y: 32 }, { x: 30, y: 14 }, { x: 30, y: 50 }, { x: 48, y: 32 }];
const PLAN = [{ x: 34, y: 32 }, { x: 62, y: 12 }, { x: 60, y: 52 }, { x: 84, y: 28 }];
const RUN = 1300;
const PASS = 420;

const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const smooth = (t) => t * t * (3 - 2 * t);
const keep = ({ x, y }) => ({ x: Math.min(96, Math.max(4, x)), y: Math.min(60, Math.max(4, y)) });
const KEYS = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] };

// Where everyone is, `time` ms after the drill starts. The ball runs with player 1, then is passed down the line.
function frameAt(time, ends) {
  if (time < RUN) {
    const players = START.map((from, i) => mix(from, ends[i], smooth(time / RUN)));
    return { players, ball: players[0] };
  }
  const passes = (time - RUN) / PASS;
  const from = Math.min(Math.floor(passes), ends.length - 1);
  const to = Math.min(from + 1, ends.length - 1);
  return { players: ends, ball: mix(ends[from], ends[to], smooth(passes - Math.floor(passes))) };
}

export default function DrillDemo() {
  const [ends, setEnds] = useState(PLAN);
  const [frame, setFrame] = useState(null);
  const pitch = useRef(null);
  const dragging = useRef(null);
  const raf = useRef(0);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const move = (i, point) => {
    cancelAnimationFrame(raf.current);
    setFrame(null);
    setEnds((all) => all.map((p, j) => (j === i ? keep(typeof point === "function" ? point(p) : point) : p)));
  };

  const pointFrom = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(pitch.current.getScreenCTM().inverse());

  const run = () => {
    cancelAnimationFrame(raf.current);
    const length = RUN + PASS * (ends.length - 1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFrame(frameAt(length, ends));
      return;
    }
    const began = performance.now();
    const step = (now) => {
      const time = Math.min(length, Math.max(0, now - began));
      setFrame(frameAt(time, ends));
      if (time < length) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const players = frame ? frame.players : ends;
  const ball = frame ? frame.ball : START[0];

  return (
    <Demo label="Draw a drill" how="Drag a player, then run the drill." note={<>My own small version, not the real 8lete screen.<span className="dm-keys"> You can also pick a player with Tab and use the arrow keys.</span></>}>
      <svg ref={pitch} className="dm-pitch" viewBox="0 0 100 64" role="group" aria-label="A football pitch with four players">
        <g className="dm-lines" aria-hidden="true">
          <rect x="1.5" y="1.5" width="97" height="61" />
          <path d="M50 1.5V62.5M1.5 17H15V47H1.5M98.5 17H85V47H98.5" />
          <circle cx="50" cy="32" r="8" />
        </g>
        <g className="dm-runs" aria-hidden="true">
          {START.map((from, i) => <path key={i} d={`M${from.x} ${from.y}L${ends[i].x} ${ends[i].y}`} />)}
          {START.map((from, i) => <circle key={i} cx={from.x} cy={from.y} r="1.1" />)}
        </g>
        {players.map((p, i) => (
          <g
            key={i}
            className="dm-player"
            transform={`translate(${p.x} ${p.y})`}
            tabIndex={0}
            role="button"
            aria-label={`Player ${i + 1}. Move with the arrow keys.`}
            onPointerDown={(e) => { dragging.current = i; e.currentTarget.setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => { if (dragging.current === i) move(i, pointFrom(e)); }}
            onPointerUp={() => { dragging.current = null; }}
            onPointerCancel={() => { dragging.current = null; }}
            onKeyDown={(e) => {
              const by = KEYS[e.key];
              if (!by) return;
              e.preventDefault();
              move(i, (q) => ({ x: q.x + by[0], y: q.y + by[1] }));
            }}
          >
            <circle className="dm-hit" r="7" />
            <circle className="dm-shirt" r="3.6" />
            <text y="1.5" aria-hidden="true">{i + 1}</text>
          </g>
        ))}
        <circle className="dm-ball" cx={ball.x + 3.4} cy={ball.y + 3} r="1.5" aria-hidden="true" />
      </svg>
      <div className="dm-actions">
        <button type="button" className="st-link" onClick={run}>Run the drill</button>
        <button type="button" className="st-link" onClick={() => { cancelAnimationFrame(raf.current); setFrame(null); setEnds(PLAN); }}>Start over</button>
      </div>
    </Demo>
  );
}
