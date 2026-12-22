/* eslint-disable react/prop-types */
import { useEffect, useId, useRef, useState } from "react";

export function Demo({ label, how, note, children }) {
  return (
    <div className="dm" role="group" aria-label={label}>
      <p className="dm-how">{how}</p>
      {children}
      <p className="dm-note">{note}</p>
    </div>
  );
}

// With `hint`, the handle wiggles once when it comes into view, so people see that it moves.
export function Slider({ label, value, text, hint = false, ...input }) {
  const id = useId();
  const range = useRef(null);
  const [wiggle, setWiggle] = useState(false);

  useEffect(() => {
    if (!hint) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setWiggle(true);
      observer.disconnect();
    }, { threshold: 1, rootMargin: "0px 0px -20% 0px" });
    observer.observe(range.current);
    return () => observer.disconnect();
  }, [hint]);

  return (
    <div className="dm-slider">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{text}</output>
      <input ref={range} id={id} className={wiggle ? "dm-wiggle" : undefined} type="range" value={value} aria-valuetext={text} {...input} />
    </div>
  );
}
