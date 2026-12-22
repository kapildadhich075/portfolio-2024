import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Clip, Credits, Film, Reel, Scene } from "./parts";
import BillDemo from "./BillDemo";
import PostCredits from "./PostCredits";
import MusicCard from "./MusicCard";
import Walkway from "./Walkway";
import useMusic from "./useMusic";
import "./story.css";

const EMAIL = "mailto:kapildadhich075@gmail.com";

export default function Story() {
  const musicButton = useRef(null);
  const films = useRef(null);
  const [inFilms, setInFilms] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [clipWithSound, setClipWithSound] = useState(null);
  const [selected, setSelected] = useState(false);
  const [viewer, setViewer] = useState("");
  const music = useMusic(clipWithSound !== null);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  // The header goes dark with the page, once the films reach the top of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInFilms(entry.isIntersecting), { rootMargin: "-26px 0px -94% 0px" });
    observer.observe(films.current);
    return () => observer.disconnect();
  }, []);

  const closeMusic = useCallback(() => {
    // Closing the card must not strand keyboard focus, or steal it from somewhere else.
    const inCard = document.activeElement?.closest(".rc");
    setChoosing(false);
    if (inCard) musicButton.current.focus({ preventScroll: true });
  }, []);

  const toggleMusic = () => {
    if (music.record) music.stop();
    setChoosing(!music.record);
  };

  const soundFor = (name) => ({
    name,
    hasSound: clipWithSound === name,
    onSound: (on) => setClipWithSound((current) => (on ? name : current === name ? null : current)),
  });

  return (
    <div className="story">
      <a href="#top" className="st-skip">Skip to the story</a>
      <header className={`st-header${inFilms ? " st-dark" : ""}`}>
        <a href="#top" className="st-name"><strong>Kapil Dadhich</strong>, product engineer</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#films">Films</a>
          <a href="/kapil-resume.pdf">Résumé</a>
          <a href={EMAIL}>Email</a>
          <button ref={musicButton} type="button" className="st-link" onClick={toggleMusic}>
            {music.record ? "Stop music" : "Play music"}
          </button>
        </nav>
      </header>

      <main id="top">
        <section className="st-still st-hero">
          <picture>
            <source media="(max-width: 700px)" srcSet="/story/hero-phone.jpg" />
            <img src="/story/hero.jpg" alt="Kapil on a bench beside flooded paddy fields" />
          </picture>
          <h1 className="st-subtitle">I make software for people at work, and films about people who build.</h1>
        </section>

        <div className="st-block">
          <Scene
            credits={[
              ["Now", "Product engineer, Adamantium Digital"],
              ["Before", "Traydo, 8lete, Spacedust Agency"],
              ["Software jobs", "Since 2021"],
              ["I work with", "React, Next.js, TypeScript, React Native, NestJS, PostgreSQL"],
            ]}
          >
            <p className="st-lead">I’m Kapil, a product engineer in Mumbai. I sit with people, understand their day, and build the thing they need. Companies call it forward-deployed engineering.</p>
          </Scene>

          <Scene
            id="work"
            title="An accountant opens a bill."
            project="Adamantium Books takes a bill from Gmail to Tally, where the company keeps its accounts."
            media={<BillDemo />}
            credits={[
              ["Built at", "Adamantium Digital, 2026"],
              ["I built", "Bill review, voucher entry, entry preview, Tally export"],
            ]}
          >
            <p>They check it against the original, look at both sides of the entry, and send it on. To build that screen, I first had to learn what “outstanding” means to a finance team: what is still left to pay, after every part payment.</p>
          </Scene>

          <Scene
            title="Someone is waiting for a parcel."
            project="EaseYourLife is a delivery app, for people who book and people who drive."
            credits={[
              ["Built at", "Adamantium Digital, 2026"],
              ["I built", "Customer booking, chat booking, driver screens"],
              ["Built with", "React Native, Expo, Supabase, Razorpay"],
            ]}
          >
            <p>Booking it is easy. Then someone cancels halfway. Who gets the money back? How much? Who says yes?</p>
            <p>I couldn’t write the code until those questions had answers.</p>
          </Scene>
        </div>

        <Clip
          {...soundFor("rickshaw")}
          label="An auto-rickshaw at night with a passenger working on a laptop in the back seat"
          line="Bengaluru, at night. Someone is still working."
        />

        <div className="st-block">
          <Scene quiet title="I also built these.">
            <ul className="st-list">
              <li><strong>TCH Financials</strong> runs creator campaigns, from the brief to the bill, and shows if they made money. Adamantium Digital, 2026.</li>
              <li><strong>8lete</strong> helps coaches plan a session with AI, then draw the drills on a pitch. 2025 to 2026.</li>
              <li><strong>Traydo</strong> moves freight. When one shipment changes, every screen has to know. I owned the whole frontend. 2025 to 2026.</li>
            </ul>
            <p>Does your team have work like this? <a href={EMAIL}>Write to me</a>.</p>
          </Scene>
        </div>

        <Clip
          {...soundFor("cricket")}
          label="Kapil bowling in a cricket match, in whites, as the batter sets off for a run"
          line="That’s me, bowling."
        />

        <div className="st-block">
          <Scene quiet title="In 8th grade I started two things.">
            <p>Cricket and coding. I played for my district, and went to two hackathons at a college while I was still in school. I was the youngest one there.</p>
            <p>With friends, I spoke in lines from BB Ki Vines, Bhuvan Bam’s comedy videos on YouTube. I used to think: if he can do this, maybe I can too.</p>
          </Scene>
          <Scene
            quiet
            title="Then the world shut down."
            credits={[
              ["The show", "The Cousins Show, YouTube, 2020 to 2022"],
              ["One guest", "Mihir Desai, one of the directors of Mirzapur"],
            ]}
          >
            <p>My cousin and I started a talk show. We called people and asked them about their lives. That’s how I learned production and interviewing.</p>
            <p>My first software job came in 2021. They asked me to build a camera app. Of course they did.</p>
          </Scene>
          <Scene quiet title="Then I left home.">
            <p>I left Jodhpur with dreams in my backpack and doubts in my pocket. I came to Mumbai for clarity. I was still confused.</p>
            <p>
              People ask what I really do. <span className={selected ? "st-selected" : undefined}>Cricket, design, films, code?</span> My answer is{" "}
              <button type="button" className="st-link st-inline" aria-pressed={selected} onClick={() => setSelected(!selected)}>Ctrl + A</button>. Select all.
            </p>
          </Scene>
        </div>

        <div id="films" ref={films} className="st-dark">
          <div className="st-still">
            <img src="/story/bitshala.jpg" alt="Snow on the mountains above Dharamshala, seen between pines" loading="lazy" />
            <p className="st-subtitle">A few days in Dharamshala, surrounded by people building things that actually matter.</p>
          </div>

          <div className="st-block">
            <Scene
              title="I took my camera to the builders."
              credits={[
                ["The film", "BOSS Summit aftermovie, 2026"],
                ["Directed, shot and edited by", "Kapil Dadhich"],
                ["On X", <a key="watch" href="https://x.com/kapildadhich075/status/2049838588234498130">Watch the aftermovie</a>],
              ]}
            >
              <p>Bitshala took its people to the mountains. They debated and they built. I covered all of it on my own, from the first shot to the final edit.</p>
            </Scene>

            <Reel
              image="/story/apnapan.jpg"
              href="https://www.instagram.com/p/DdmahaPsThL/"
              alt="Cover of the Apnapan reel"
              title="When did you stop asking for water?"
              watch={<><a href="https://www.instagram.com/p/DdmahaPsThL/">Watch Apnapan</a>, 589,805 plays by 20 December 2026</>}
            >
              <p>At a friend’s house, first you ask where the water is. Then which glass to use. One day you just pour it yourself and sit back.</p>
              <p>Nobody remembers the date guest mode went off.</p>
            </Reel>
            <Reel
              video="perspective"
              alt="Kapil’s short film Perspective: a man gets into a car in a parking garage and drives through the city at night"
              title="One man, one car, one night."
              watch="Perspective, a short film. Plays here without sound."
            >
              <p>A city seen through solitude and chaos.</p>
            </Reel>
            <Reel
              image="/story/bb.jpg"
              href="https://www.instagram.com/p/DVsaTJwDkOk/"
              alt="Kapil shaking hands with Bhuvan Bam"
              title="Then I met him."
              watch={<><a href="https://www.instagram.com/p/DVsaTJwDkOk/">Watch the meeting</a>, 681,641 plays by 20 December 2026</>}
            >
              <p>Years after school, I was standing in front of Bhuvan Bam. I told him a joke about Angry Masterji, one of his characters.</p>
              <p>Dreams are not imaginary. They are just a little delayed.</p>
            </Reel>

            <Scene
              title="Casey was there from the start."
              media={<><Film name="life" label="Kapil’s 21-second film: he walks against a moving walkway at Mumbai airport" /><Walkway /></>}
              credits={[
                ["Casey’s film", <a key="casey" href="https://www.youtube.com/watch?v=L9VBpbnXhWk">Life Explained in 27 Seconds</a>],
                ["My tribute", <a key="mine" href="https://www.instagram.com/reel/Dfr4fGFsJz9/">Also on Instagram</a>],
              ]}
            >
              <p>Casey Neistat explained life in 27 seconds, on a moving walkway, going the wrong way. Years later I found my own, at Mumbai airport. Mine took 21 seconds. It’s my thank you to him.</p>
            </Scene>

            <Scene title="On Monday, another bill.">
              <p className="st-lead">I want to keep sitting with people and building what they need. If your team has work like that, <a href={EMAIL}>write to me</a>.</p>
            </Scene>

            <section className="st-end" aria-label="Credits">
              <Credits
                rows={[
                  ["Product engineer", "Adamantium Digital, 2026 to now"],
                  ["Frontend engineer", "Traydo, 2025 to 2026"],
                  ["Frontend and design", "8lete, 2025 to 2026"],
                  ["Software engineer", "Spacedust Agency, 2022 to 2024"],
                  ["Flutter intern", "OnePercent, 2021"],
                  ["Video editor", "The Lecture Room, from 2019, and its website later"],
                ]}
              />
              <Credits
                rows={[
                  ["Also built", "CICO, CreatorLedger, CORE, Peppermint Productions, Elements Media Works"],
                  ["For fun", <>
                    <a href="https://doomsday-name-generator.netlify.app/">Will Return</a>, <a href="https://mp4titles.netlify.app/">MP4 Titles</a>, <a href="/squish/index.html">Squish Face</a>
                  </>],
                ]}
              />
              <Credits
                rows={[
                  ["Watched by", <input
                    key="viewer"
                    className="st-viewer"
                    value={viewer}
                    onChange={(e) => setViewer(e.target.value)}
                    placeholder="Type your name"
                    aria-label="Your name, for the credits"
                    autoComplete="off"
                    maxLength={40}
                  />],
                ]}
              />
              <Credits
                rows={[
                  ["Résumé", <a key="pdf" href="/kapil-resume.pdf">PDF, two pages</a>],
                  ["Email", <a key="email" href={EMAIL}>kapildadhich075<wbr />@gmail.com</a>],
                  ["Elsewhere", <>
                    <a href="https://www.linkedin.com/in/kapildadhich075/">LinkedIn</a>, <a href="https://github.com/kapildadhich075">GitHub</a>, <a href="https://x.com/kapildadhich075">X</a>, <a href="https://www.instagram.com/kapildadhich075/">Instagram</a>, <a href="https://www.youtube.com/@kapildadhich075">YouTube</a>
                  </>],
                ]}
              />
            </section>
            <PostCredits />
          </div>
        </div>
      </main>

      <audio {...music.player} />
      {choosing && <MusicCard music={music} onClose={closeMusic} />}
    </div>
  );
}
