/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { NEEDLE_MS, RECORDS } from "./records";
import "./records.css";

const LISTEN_MS = 600;
const LEAVE_MS = 500;
const SLOW_NETWORK_MS = 5000;

export function Disc({ record }) {
  return <span className="rc-disc"><img src={record.sleeve} alt="" /></span>;
}

// The opening scene. Pick a record, the needle drops, and the page begins.
export default function RecordPlayer({ music, onDone }) {
  const dialog = useRef(null);
  const heading = useRef(null);
  const [picked, setPicked] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { record, sounding } = music;
  const needleDown = record !== null && sounding;

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
    heading.current.focus();
  }, []);

  // Once a record is picked, wait for the needle, listen for a moment, then go.
  useEffect(() => {
    if (!picked) return undefined;
    const wait = needleDown ? NEEDLE_MS + LISTEN_MS : SLOW_NETWORK_MS;
    const timer = setTimeout(() => setLeaving(true), wait);
    return () => clearTimeout(timer);
  }, [picked, needleDown, record]);

  useEffect(() => {
    if (!leaving) return undefined;
    const timer = setTimeout(() => dialog.current?.close(), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  let skip = "No music, just the story";
  if (record) skip = "Go to the story";

  return (
    <dialog ref={dialog} className={`rc${leaving ? " rc-leaving" : ""}`} aria-labelledby="rc-title" onClose={onDone}>
      <div className="rc-room">
        <div className={`rc-deck${needleDown ? " rc-on" : ""}`} aria-hidden="true">
          {record && <Disc key={record.id} record={record} />}
          <svg className="rc-arm" viewBox="0 0 100 100">
            <circle cx="97" cy="8" r="5.5" />
            <g>
              <path d="M97 8V58L95.6 68" />
              <path className="rc-head" d="M95.9 65L95 71" />
            </g>
          </svg>
        </div>
        <div className="rc-choose">
          <p>A story by Kapil Dadhich, product engineer</p>
          <h2 id="rc-title" ref={heading} tabIndex={-1}>What should we play?</h2>
          <ul>
            {RECORDS.map((r) => (
              <li key={r.id}>
                <button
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
          <button type="button" className="st-link" onClick={() => dialog.current.close()}>{skip}</button>
        </div>
      </div>
    </dialog>
  );
}
