import { useEffect, useRef, useState } from "react";

const FULL = 0.5;
const UNDER_A_CLIP = 0.1;

// Plays one record at a time. Silent until the visitor picks one, and quieter while a clip has its sound on.
export default function useMusic(clipHasSound) {
  const audio = useRef(null);
  const [record, setRecord] = useState(null);
  const [sounding, setSounding] = useState(false);

  const start = () => audio.current?.play().catch((error) => {
    // Picking another record interrupts this one. That is not a failure.
    if (error.name !== "AbortError") setRecord(null);
  });

  // Has to run inside the click itself, or phones refuse to play.
  const play = (next) => {
    const el = audio.current;
    setSounding(false);
    setRecord(next);
    el.src = next.src;
    el.volume = clipHasSound ? UNDER_A_CLIP : FULL;
    start();
  };

  const stop = () => {
    audio.current.pause();
    setRecord(null);
    setSounding(false);
  };

  const on = record !== null;

  useEffect(() => {
    const el = audio.current;
    if (!on) return undefined;
    const target = clipHasSound ? UNDER_A_CLIP : FULL;
    // iPhones ignore volume changes, so there the music pauses under a clip instead.
    const before = el.volume;
    el.volume = before === 0.3 ? 0.31 : 0.3;
    const canFade = el.volume !== before;
    el.volume = before;
    if (!canFade) {
      if (clipHasSound) el.pause();
      else if (!document.hidden && el.paused) start();
      return undefined;
    }
    const timer = setInterval(() => {
      const gap = target - el.volume;
      if (Math.abs(gap) < 0.02) {
        el.volume = target;
        clearInterval(timer);
      } else {
        el.volume += Math.sign(gap) * 0.02;
      }
    }, 40);
    return () => clearInterval(timer);
  }, [on, clipHasSound]);

  useEffect(() => {
    if (!on) return undefined;
    const onVisibility = () => {
      if (document.hidden) audio.current.pause();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [on]);

  const player = { ref: audio, loop: true, preload: "none", onPlaying: () => setSounding(true) };

  return { player, record, sounding, play, stop };
}
