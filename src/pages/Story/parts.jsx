/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";

export function Credits({ rows }) {
  return (
    <dl className="st-credits">
      {rows.map(([role, value]) => (
        <div key={role}><dt>{role}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

// The one layout: credits on the left, the story on the right, anything to look at underneath the story.
// Quiet scenes have a smaller title, so the main work stands out.
export function Scene({ id, quiet = false, title, project, credits, media, children }) {
  return (
    <section id={id} className={`st-scene${quiet ? " st-quiet" : ""}`}>
      <div className="st-story">
        {title && <h2>{title}</h2>}
        {project && <p className="st-name-line">{project}</p>}
        {children}
      </div>
      {credits && <Credits rows={credits} />}
      {media && <div className="st-media">{media}</div>}
    </section>
  );
}

// Plays a silent loop only while it is on screen. It starts paused for people who prefer less motion.
function usePlayOnScreen(video, onLeave) {
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const el = video.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !paused) el.play().catch(() => {});
      else el.pause();
      if (!entry.isIntersecting) onLeave?.current?.();
    }, { threshold: 0.15 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [video, onLeave, paused]);

  return [paused, setPaused];
}

function LoopingCover({ name, label }) {
  const video = useRef(null);
  const [paused, setPaused] = usePlayOnScreen(video);
  return (
    <>
      <video ref={video} src={`/story/${name}.mp4`} poster={`/story/${name}.jpg`} aria-label={label} muted loop playsInline preload="none" />
      <button type="button" className="st-link" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
    </>
  );
}

export function Reel({ image, href, video, alt, title, watch, children }) {
  return (
    <section className="st-reel">
      <div className="st-reel-cover">
        {video ? <LoopingCover name={video} label={alt} /> : <a href={href}><img src={image} alt={alt} loading="lazy" /></a>}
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
export function Clip({ name, label, line, hasSound = false, onSound }) {
  const video = useRef(null);
  const release = useRef(null);
  release.current = hasSound ? () => onSound(false) : null;

  const [paused, setPaused] = usePlayOnScreen(video, release);

  useEffect(() => {
    video.current.muted = !hasSound;
  }, [hasSound]);

  const toggleSound = () => {
    video.current.muted = hasSound;
    if (!hasSound) {
      setPaused(false);
      video.current.play().catch(() => {});
    }
    onSound(!hasSound);
  };

  return (
    <div className="st-clip">
      <video ref={video} src={`/story/${name}.mp4`} poster={`/story/${name}.jpg`} aria-label={label} muted loop playsInline preload="none" />
      <div className="st-clip-controls">
        <button type="button" className="st-link" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
        {onSound && <button type="button" className="st-link" onClick={toggleSound}>{hasSound ? "Mute" : "Unmute"}</button>}
      </div>
      <p className="st-subtitle">{line}</p>
    </div>
  );
}
