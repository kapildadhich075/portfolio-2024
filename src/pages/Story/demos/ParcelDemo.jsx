import { useId, useState } from "react";
import { Demo } from "./Demo";
import { rupees } from "./money";

const FARE = 120;
const STOPS = [
  { name: "Just booked", refund: 120, who: "Nobody. It happens on its own.", why: "No driver has moved yet." },
  { name: "Driver on the way", refund: 90, who: "Nobody. It happens on its own.", why: "The driver spent petrol, so they keep a little." },
  { name: "Parcel picked up", refund: 40, who: "A person at support.", why: "The parcel has to come back too, so the driver keeps more." },
  { name: "At the door", refund: 0, who: "A person at support.", why: "The trip is done. The driver earned it." },
];

export default function ParcelDemo() {
  const [at, setAt] = useState(1);
  const name = useId();
  const stop = STOPS[at];

  return (
    <Demo label="Cancel a delivery" how="Pick when to cancel, and see who gets the money." note="My own example, not the company’s real rules.">
      <fieldset className="dm-route">
        <legend>A {rupees(FARE)} delivery, cancelled when it is…</legend>
        <div className="dm-stops" style={{ "--at": at / (STOPS.length - 1) }}>
          {STOPS.map((s, i) => (
            <label key={s.name}>
              <input type="radio" name={name} checked={i === at} onChange={() => setAt(i)} />
              <span>{s.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="dm-answer" aria-live="polite">{rupees(stop.refund)} <span>goes back. {stop.why}</span></p>
      <dl className="dm-sum">
        <div><dt>The driver keeps</dt><dd>{rupees(FARE - stop.refund)}</dd></div>
        <div><dt>Who says yes</dt><dd>{stop.who}</dd></div>
      </dl>
    </Demo>
  );
}
