import { useEffect, useRef, useState } from "react";

const FULL = 0.5;
const UNDER_A_CLIP = 0.1;

// Background music. Silent until the visitor asks for it, and quieter while a clip has its sound on.
export default function useMusic(clipHasSound) {
  const audio = useRef(null);
  const [on, setOn] = useState(false);

  const play = () => audio.current?.play().catch(() => setOn(false));

  const toggle = () => {
    if (on) {
      setOn(false);
      return;
    }
    audio.current.volume = 0;
    setOn(true);
    play();
  };

  useEffect(() => {
    const el = audio.current;
    if (!on) {
      el.pause();
      return undefined;
    }
    const target = clipHasSound ? UNDER_A_CLIP : FULL;
    // iPhones ignore volume changes, so there the music pauses under a clip instead.
    const before = el.volume;
    el.volume = before === 0.3 ? 0.31 : 0.3;
    const canFade = el.volume !== before;
    el.volume = before;
    if (!canFade) {
      if (clipHasSound) el.pause();
      else if (!document.hidden) play();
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
      else play();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [on]);

  return { audio, on, toggle };
}
