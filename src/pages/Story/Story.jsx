import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Clip, Credits, Film, Reel, Scene } from "./parts";
import Walkway from "./Walkway";
import useMusic from "./useMusic";
import "./story.css";

const EMAIL = "mailto:kapildadhich075@gmail.com";

export default function Story() {
  const [clipWithSound, setClipWithSound] = useState(null);
  const [selected, setSelected] = useState(false);
  const music = useMusic(clipWithSound !== null);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const soundFor = (name) => ({
    name,
    hasSound: clipWithSound === name,
    onSound: (on) => setClipWithSound((current) => (on ? name : current === name ? null : current)),
  });

  return (
    <div className="story">
      <header className="st-header">
        <a href="#top" className="st-name"><strong>Kapil Dadhich</strong>, product engineer</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#films">Films</a>
          <a href="/kapil-resume.pdf">Résumé</a>
          <a href={EMAIL}>Email</a>
          <button type="button" className="st-link" onClick={music.toggle}>{music.on ? "Stop music" : "Play music"}</button>
        </nav>
      </header>

      <main id="top">
        <section className="st-hero">
          <img src="/story/hero.jpg" alt="Kapil on a bench beside flooded paddy fields" />
          <h1 className="st-subtitle">I build software for the way people work, and make films about the people building things.</h1>
        </section>

        <div className="st-block">
          <Scene
            id="work"
            title="An accountant opens a bill."
            credits={[
              ["The product", "Adamantium Books"],
              ["Built at", "Adamantium Digital"],
              ["I built", "Bill review, voucher entry, entry preview, Tally export"],
            ]}
          >
            <p>It came in on Gmail. They check it against the original, look at both sides of the entry, and send it to Tally.</p>
            <p>I made that screen at Adamantium Digital, where I work now. To make it, I first had to understand part payments, and what “outstanding” really means to a finance team.</p>
          </Scene>
          <Scene
            title="Somewhere else, a campaign begins."
            credits={[
              ["The product", "TCH Financials"],
              ["Built at", "Adamantium Digital"],
              ["I built", "Briefs and approvals, multi-deal campaigns, billing, profit reports, alerts, roles"],
              ["Built with", "Next.js, NestJS, PostgreSQL"],
            ]}
          >
            <p>It starts as a brief and ends as a bill. In between there are approvals, a different deal for every creator, and the question everybody has: did we make money? I put all of it in one place.</p>
          </Scene>
          <Scene
            title="And someone is waiting for a parcel."
            credits={[
              ["The product", "EaseYourLife"],
              ["Built at", "Adamantium Digital"],
              ["I built", "Customer booking, chat booking, driver screens"],
              ["Built with", "React Native, Expo, Supabase, Razorpay"],
            ]}
          >
            <p>Booking it is the easy part. Then someone cancels halfway. Who gets the money back? How much? Who says yes? That had to be answered before I could code it.</p>
          </Scene>
        </div>

        <Clip
          {...soundFor("rickshaw")}
          label="An auto-rickshaw at night with a passenger working on a laptop in the back seat"
          line="Bengaluru, at night. Someone is still working."
        />

        <div className="st-block">
          <Scene title="In 8th grade I started two things.">
            <p>Cricket and coding. I did both, along with studies, till 12th. I played for my district.</p>
            <p>I was still in school when I went to two hackathons at a college. I was the youngest one there.</p>
            <p>The rest of the time my friends and I talked in BB Ki Vines dialogues, like code words. I used to think: if he can do this, maybe I can too.</p>
          </Scene>
          <Clip
            {...soundFor("cricket")}
            className="st-clip-bleed"
            label="Kapil bowling in a cricket match, in whites, as the batter sets off for a run"
            line="That’s me, bowling."
          />
          <Scene
            title="Then the world shut down."
            credits={[
              ["The show", "The Cousins Show, YouTube, 2020 to 2022"],
              ["One guest", "Mihir Desai, one of the directors of Mirzapur"],
            ]}
          >
            <p>In 2019 I started at The Lecture Room as a video editor. In 2020 the pandemic came, and my cousin and I started a talk show on YouTube. We called people and asked them about their lives.</p>
            <p>That is how I learned production, editing, storytelling and interviews. By doing them, alongside code.</p>
            <p>My first software job came in 2021. They asked me to build a camera app. Later I built The Lecture Room’s website too.</p>
          </Scene>
          <Scene
            title="Casey was there from the start."
            media={<><Film name="life" label="Kapil’s 21-second film: he walks against a moving walkway at Mumbai airport" /><Walkway /></>}
            credits={[
              ["Casey’s film", <a key="casey" href="https://www.youtube.com/watch?v=L9VBpbnXhWk">Life Explained in 27 Seconds</a>],
              ["My tribute", <a key="mine" href="https://www.instagram.com/reel/Dfr4fGFsJz9/">Also on Instagram</a>],
            ]}
          >
            <p>Casey Neistat once explained life in 27 seconds, on a moving walkway, going the wrong way. He is one of the reasons I make films.</p>
            <p>Years later I was at Mumbai airport and there it was, the same walkway. I made mine in 21 seconds. It’s my thank you to him.</p>
          </Scene>
          <Scene title="Then I left home.">
            <p>I left Jodhpur with dreams in my backpack and doubts in my pocket. I came to Mumbai for clarity. I was still confused.</p>
            <p>
              People ask what I really do. <span className={selected ? "st-selected" : undefined}>Cricket, design, films, code?</span> My answer is{" "}
              <button type="button" className="st-link st-inline" aria-pressed={selected} onClick={() => setSelected(!selected)}>Ctrl + A</button>. Select all.
            </p>
          </Scene>
          <Scene
            title="I built for coaches."
            credits={[
              ["The product", "8lete"],
              ["I built", "Session-plan generator, drill diagrams, avatar creator"],
              ["Built with", "React, Next.js, TypeScript"],
            ]}
          >
            <p>A coach describes the session they want to run. The tool drafts a plan with AI, and the coach draws the drills on a 2D pitch.</p>
          </Scene>
          <Scene
            title="And for people who move freight."
            credits={[
              ["The product", "Traydo"],
              ["I built", "The frontend, with live updates over WebSockets"],
            ]}
          >
            <p>When a shipment changes, the screen has to change too. The frontend was mine. I worked on it directly with the CTO, a backend engineer and a designer.</p>
          </Scene>
        </div>

        <div id="films" className="st-films">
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
                ["Watch", <a key="watch" href="https://x.com/kapildadhich075/status/2049838588234498130">On X</a>],
              ]}
            >
              <p>Bitshala took its people to the mountains. They debated, they built, and I covered the whole event on my own, from the first shot to the final edit. I do the same work they do, so I knew what I was looking at. Grateful to be part of this one.</p>
            </Scene>
            <Reel
              image="/story/apnapan.jpg"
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
              title="A city seen through solitude and chaos."
              watch="Perspective, a short film. Plays here without sound."
            >
              <p>One man, one car, one night.</p>
            </Reel>
            <Reel
              image="/story/bb.jpg"
              alt="Kapil shaking hands with Bhuvan Bam"
              title="Then I met him."
              watch={<><a href="https://www.instagram.com/p/DVsaTJwDkOk/">Watch the meeting</a>, 681,641 plays by 20 December 2026</>}
            >
              <p>Years after school, I was standing in front of Bhuvan Bam. I told him an Angry Masterji joke.</p>
              <p>Dreams are not imaginary. They are just a little delayed.</p>
            </Reel>
            <Scene title="On Monday, another bill.">
              <p>This is what I want to keep doing: sit with people, understand their work, and build the thing they need. Companies call it forward-deployed engineering.</p>
              <p>If your team has a problem like that, <a href={EMAIL}>write to me</a>.</p>
            </Scene>
          </div>

          <section className="st-end" aria-label="Credits">
            <Credits
              rows={[
                ["Product engineer", "Adamantium Digital, 2026 to now"],
                ["Frontend engineer", "Traydo, 2025 to 2026"],
                ["Frontend and design", "8lete, 2025 to 2026"],
                ["Software engineer", "Spacedust Agency, 2022 to 2024"],
                ["Flutter intern", "OnePercent, 2021"],
                ["Video editor", "The Lecture Room, from 2019"],
              ]}
            />
            <Credits
              rows={[
                ["Also built", <>CICO, creator search<br />CreatorLedger, iOS and Android<br />CORE<br />Peppermint Productions<br />Elements Media Works</>],
                ["For fun", <>
                  <a href="https://doomsday-name-generator.netlify.app/">Will Return</a>, end credits for anyone<br />
                  <a href="https://mp4titles.netlify.app/">MP4 Titles</a>, subtitles by AI<br />
                  <a href="/squish/index.html">Squish Face</a>, go on, pull my cheeks
                </>],
              ]}
            />
            <Credits
              rows={[
                ["Résumé", <a key="pdf" href="/kapil-resume.pdf">PDF, two pages</a>],
                ["Email", <a key="email" href={EMAIL}>kapildadhich075@gmail.com</a>],
                ["Elsewhere", <>
                  <a href="https://www.linkedin.com/in/kapildadhich075/">LinkedIn</a>, <a href="https://github.com/kapildadhich075">GitHub</a>, <a href="https://x.com/kapildadhich075">X</a>, <a href="https://www.instagram.com/kapildadhich075/">Instagram</a>, <a href="https://www.youtube.com/@kapildadhich075">YouTube</a>
                </>],
              ]}
            />
          </section>
        </div>
      </main>

      <audio ref={music.audio} src="/story/music.m4a" loop preload="none" />
      {music.on && (
        <div className="st-music-bar">
          <button type="button" className="st-link" onClick={music.toggle}>Stop music</button>
        </div>
      )}
    </div>
  );
}
