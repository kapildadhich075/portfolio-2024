/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { NEEDLE_MS, RECORDS } from "./records";
import "./records.css";

const LISTEN_MS = 700;

// A small turntable in the corner. It opens from "Play music" and leaves once the record is playing.
export default function MusicCard({ music, onClose }) {
  const first = useRef(null);
  const [picked, setPicked] = useState(false);
  const { record, sounding } = music;
  const needleDown = record !== null && sounding;

  useEffect(() => {
    first.current.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!picked || !needleDown) return undefined;
    const timer = setTimeout(onClose, NEEDLE_MS + LISTEN_MS);
    return () => clearTimeout(timer);
  }, [picked, needleDown, record, onClose]);

  return (
    <section className="rc" aria-labelledby="rc-title" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="rc-top">
        <h2 id="rc-title">What should we play?</h2>
        <button type="button" className="st-link" onClick={onClose}>Close</button>
      </div>
      <div className={`rc-deck${needleDown ? " rc-on" : ""}`} aria-hidden="true">
        {record && <span key={record.id} className="rc-disc"><img src={record.sleeve} alt="" /></span>}
        <svg className="rc-arm" viewBox="0 0 100 100">
          <circle cx="97" cy="8" r="5.5" />
          <g>
            <path d="M97 8V58L95.6 68" />
            <path className="rc-head" d="M95.9 65L95 71" />
          </g>
        </svg>
      </div>
      <ul>
        {RECORDS.map((r, i) => (
          <li key={r.id}>
            <button
              ref={i === 0 ? first : undefined}
              type="button"
              aria-pressed={record?.id === r.id}
              onClick={() => { setPicked(true); music.play(r); }}
            >
              <img src={r.sleeve} alt="" />
              <span><strong>{r.title}</strong>{r.kind}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
