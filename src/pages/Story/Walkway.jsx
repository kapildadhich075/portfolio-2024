import { useEffect, useRef, useState } from "react";

const START = 0.5;
const BELT = 0.11;
const PUSH = 0.24;
const TOP_SPEED = 0.62;
const ENJOY_MS = 800; // after winning, extra taps are ignored for a moment
const FIRST = "Press walk. The belt goes the other way.";

const LIMBS = [
  { swing: -1, at: "30 34", d: "M30 34 L22 50 L28 62" },
  { swing: 1, at: "30 34", d: "M30 34 L38 49 L48 52" },
  { swing: 1, at: "28 68", d: "M28 68 L27 90 L22 114" },
  { swing: -1, at: "28 68", d: "M28 68 L35 90 L36 114" },
];

const messageFor = (speed) => {
  if (speed < 0.06) return "Stop, and you go backwards.";
  if (speed < 0.27) return "Walk, and you stay where you are.";
  return "Hustle, and you get ahead.";
};

// A playable version of the idea in Casey Neistat's film: a walkway that runs against you.
export default function Walkway() {
  const [message, setMessage] = useState(FIRST);
  const [done, setDone] = useState(false);
  const person = useRef(null);
  const belt = useRef(null);
  const limbs = useRef([]);
  const move = useRef({ pos: START, speed: 0, stride: 0, shift: 0, frame: 0, last: 0, wonAt: 0 });

  useEffect(() => {
    const m = move.current;
    return () => {
      cancelAnimationFrame(m.frame);
      m.frame = 0;
    };
  }, []);

  const draw = () => {
    const m = move.current;
    const percent = m.pos * 100;
    person.current.style.left = `${percent}%`;
    person.current.style.transform = `translateX(-${percent}%)`;
    belt.current.style.backgroundPositionX = `${m.shift}px`;
    const angle = Math.sin(m.stride) * Math.min(1, m.speed * 6) * 28;
    LIMBS.forEach(({ swing, at }, i) =>
      limbs.current[i].setAttribute("transform", `rotate(${angle * swing} ${at})`));
  };

  const tick = (now) => {
    const m = move.current;
    const dt = Math.min(0.05, (now - m.last) / 1000);
    m.last = now;
    m.speed *= Math.exp(-1.5 * dt);
    m.pos = Math.min(1, Math.max(0, m.pos + (m.speed - BELT) * dt));
    m.stride += m.speed * dt * 38;
    m.shift -= BELT * dt * 900;
    draw();
    if (m.pos === 1) {
      m.frame = 0;
      m.wonAt = now;
      setDone(true);
      setMessage("You got ahead.");
      return;
    }
    setMessage(messageFor(m.speed));
    m.frame = m.pos === 0 && m.speed < 0.02 ? 0 : requestAnimationFrame(tick);
  };

  const walk = () => {
    const m = move.current;
    if (done) {
      if (performance.now() - m.wonAt < ENJOY_MS) return;
      m.pos = START;
      m.speed = 0;
      setDone(false);
      setMessage(FIRST);
      draw();
      return;
    }
    m.speed = Math.min(m.speed + PUSH, TOP_SPEED);
    if (!m.frame) {
      m.last = performance.now();
      m.frame = requestAnimationFrame(tick);
    }
  };

  return (
    <div className="st-walkway">
      <div className="st-walkway-track">
        <div ref={person} className="st-walkway-person">
          <svg viewBox="0 0 60 120" width="60" height="120" aria-hidden="true">
            <circle cx="32" cy="13" r="9" fill="currentColor" stroke="none" />
            <path d="M30 30 L28 68" />
            {LIMBS.map(({ d }, i) => (
              <path key={d} d={d} ref={(el) => { limbs.current[i] = el; }} />
            ))}
          </svg>
        </div>
      </div>
      <div ref={belt} className="st-walkway-belt" aria-hidden="true" />
      <div className="st-walkway-controls">
        <button type="button" className="st-link" onClick={walk}>{done ? "Go again" : "Walk"}</button>
        <span aria-live="polite">{message}</span>
      </div>
    </div>
  );
}
