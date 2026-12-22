/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";

export function Credits({ rows }) {
  return (
    <dl className="st-credits">
      {rows.map(([role, value]) => (
        <div key={role}><dt>{role}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

export function Scene({ id, title, credits, media, children }) {
  return (
    <section id={id} className="st-scene">
      <h2>{title}</h2>
      {children}
      {media}
      {credits && <Credits rows={credits} />}
    </section>
  );
}

// Plays a silent loop only while it is on screen, and never for people who prefer less motion.
function usePlayOnScreen(video, onLeave) {
  useEffect(() => {
    const el = video.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      if (visible && !calm.matches) el.play().catch(() => {});
      else el.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
      if (!visible) onLeave?.current?.();
    }, { threshold: 0.15 });
    observer.observe(el);
    calm.addEventListener("change", update);
    return () => {
      observer.disconnect();
      calm.removeEventListener("change", update);
    };
  }, [video, onLeave]);
}

function LoopingCover({ name, label }) {
  const video = useRef(null);
  usePlayOnScreen(video);
  return <video ref={video} src={`/story/${name}.mp4`} poster={`/story/${name}.jpg`} aria-label={label} muted loop playsInline preload="none" />;
}

export function Reel({ image, video, alt, title, watch, children }) {
  return (
    <section className="st-reel">
      <div className="st-reel-cover">
        {video ? <LoopingCover name={video} label={alt} /> : <img src={image} alt={alt} loading="lazy" />}
      </div>
      <div className="st-reel-text">
        <h2>{title}</h2>
        {children}
        <p className="st-watch">{watch}</p>
      </div>
    </section>
  );
}

// A silent film to watch from start to end, with the browser's own controls.
export function Film({ name, label }) {
  return (
    <video
      className="st-film"
      src={`/story/${name}.mp4`}
      poster={`/story/${name}.jpg`}
      aria-label={label}
      controls
      muted
      playsInline
      preload="none"
    />
  );
}

// Loops silently while on screen. Pass onSound to offer the clip's own sound.
export function Clip({ name, label, line, className = "", hasSound = false, onSound }) {
  const video = useRef(null);
  const release = useRef(null);
  release.current = hasSound ? () => onSound(false) : null;

  usePlayOnScreen(video, release);

  useEffect(() => {
    video.current.muted = !hasSound;
  }, [hasSound]);

  const toggleSound = () => {
    video.current.muted = hasSound;
    if (!hasSound) video.current.play().catch(() => {});
    onSound(!hasSound);
  };

  return (
    <div className={`st-clip ${className}`}>
      <video ref={video} src={`/story/${name}.mp4`} poster={`/story/${name}.jpg`} aria-label={label} muted loop playsInline preload="none" />
      {onSound && (
        <button type="button" className="st-link st-clip-sound" onClick={toggleSound}>{hasSound ? "Mute" : "Unmute"}</button>
      )}
      <p className="st-subtitle">{line}</p>
    </div>
  );
}
