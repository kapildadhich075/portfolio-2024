import { useEffect, useRef, useState } from "react";

// The last scene. The face runs on WebGL, so it only exists when someone is close.
// It starts early, so the face is ready when they arrive.
export default function PostCredits() {
  const section = useRef(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: "1600px" });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={section} className="st-post">
      <h2>You stayed for the post-credit scene.</h2>
      <p>I never skip them either. Go on, pull my face.</p>
      <div className="st-face">
        {near && <iframe src="/squish/index.html" title="A cartoon of Kapil’s face that stretches when you drag it" />}
      </div>
      <p className="st-return">Kapil will return.</p>
      <p><a href="https://doomsday-name-generator.netlify.app/">Make one with your name</a></p>
    </section>
  );
}
