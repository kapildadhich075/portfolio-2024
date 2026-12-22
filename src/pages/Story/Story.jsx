import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Clip, Credits, Film, Reel, Scene } from "./parts";
import PostCredits from "./PostCredits";
import Walkway from "./Walkway";
import RecordPlayer, { Disc } from "./RecordPlayer";
import useMusic from "./useMusic";
import BillDemo from "./demos/BillDemo";
import CampaignDemo from "./demos/CampaignDemo";
import ParcelDemo from "./demos/ParcelDemo";
import DrillDemo from "./demos/DrillDemo";
import { PROJECTS } from "./projects";
import "./story.css";
import "./demos/demos.css";

const EMAIL = "mailto:kapildadhich075@gmail.com";

// The opening plays once a visit, and not for someone who followed a link to one part of the page.
const SEEN = "opening-seen";
function firstVisit() {
  try {
    return !window.location.hash && !sessionStorage.getItem(SEEN);
  } catch {
    return false;
  }
}

export default function Story() {
  const playButton = useRef(null);
  const [choosing, setChoosing] = useState(firstVisit);
  const [clipWithSound, setClipWithSound] = useState(null);
  const [selected, setSelected] = useState(false);
  const [viewer, setViewer] = useState("");
  const music = useMusic(clipWithSound !== null);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  // The Stop button disappears when pressed, so keyboard focus moves to the button that starts music again.
  const stopMusic = () => {
    music.stop();
    setTimeout(() => playButton.current?.focus({ preventScroll: true }));
  };

  const doneChoosing = () => {
    setChoosing(false);
    try {
      sessionStorage.setItem(SEEN, "yes");
    } catch {
      // Private windows can refuse storage. The opening then never shows by itself.
    }
  };

  const soundFor = (name) => ({
    name,
    hasSound: clipWithSound === name,
    onSound: (on) => setClipWithSound((current) => (on ? name : current === name ? null : current)),
  });

  return (
    <div className="story">
      <a href="#top" className="st-skip">Skip to the story</a>
      <header className="st-header">
        <a href="#top" className="st-name"><strong>Kapil Dadhich</strong>, product engineer</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#films">Films</a>
          <a href="/kapil-resume.pdf">Résumé</a>
          <a href={EMAIL}>Email</a>
          {!music.record && <button ref={playButton} type="button" className="st-link" onClick={() => setChoosing(true)}>Play music</button>}
        </nav>
      </header>

      <main id="top">
        <section className="st-hero">
          <picture>
            <source media="(max-width: 700px)" srcSet="/story/hero-phone.jpg" />
            <img src="/story/hero.jpg" alt="Kapil on a bench beside flooded paddy fields" />
          </picture>
          <h1 className="st-subtitle">I make software for people at work, and films about people who build.</h1>
        </section>

        <div className="st-block">
          <p className="st-lead">I’m Kapil, a product engineer in Mumbai. I sit with people, understand their day, and build the thing they need. Companies call it forward-deployed engineering. Right now I’m at Adamantium Digital.</p>
          <nav id="work" className="st-projects" aria-label="Projects">
            <h2>Five things I built</h2>
            <ul>
              {Object.entries(PROJECTS).map(([id, { name, what }]) => (
                <li key={id}><a href={`#${id}`}>{name}</a><span>{what}</span></li>
              ))}
            </ul>
          </nav>
          <Scene
            id="books"
            title="An accountant opens a bill."
            project={PROJECTS.books}
            media={<BillDemo />}
            credits={[
              ["Built at", "Adamantium Digital"],
              ["I built", "Bill review, voucher entry, entry preview, Tally export"],
            ]}
          >
            <p>It came in on Gmail. They check it against the original, look at both sides of the entry, and send it to Tally.</p>
            <p>I made that screen. First I had to learn what “outstanding” means to a finance team: what is still left to pay, after every part payment.</p>
          </Scene>
          <Scene
            id="tch"
            title="Somewhere else, a campaign begins."
            project={PROJECTS.tch}
            tryIt="Try it: did the campaign make money?"
            media={<CampaignDemo />}
            credits={[
              ["Built at", "Adamantium Digital"],
              ["I built", "Briefs and approvals, multi-deal campaigns, billing, profit reports, alerts, roles"],
              ["Built with", "Next.js, NestJS, PostgreSQL"],
            ]}
          >
            <p>It starts as a brief and ends as a bill. In between there are approvals, a different deal for every creator, and one question everybody has. Did we make money?</p>
            <p>I built the screens for all of it.</p>
          </Scene>
          <Scene
            id="easeyourlife"
            title="And someone is waiting for a parcel."
            project={PROJECTS.easeyourlife}
            tryIt="Try it: cancel a delivery"
            media={<ParcelDemo />}
            credits={[
              ["Built at", "Adamantium Digital"],
              ["I built", "Customer booking, chat booking, driver screens"],
              ["Built with", "React Native, Expo, Supabase, Razorpay"],
            ]}
          >
            <p>Booking it is easy. Then someone cancels halfway. Who gets the money back? How much? Who says yes?</p>
            <p>I couldn’t write the code until those questions had answers.</p>
          </Scene>
          <Scene
            id="8lete"
            title="Before this, I built for coaches."
            project={PROJECTS["8lete"]}
            tryIt="Try it: draw a drill"
            media={<DrillDemo />}
            credits={[
              ["I built", "Session-plan generator, drill diagrams, avatar creator"],
              ["Built with", "React, Next.js, TypeScript"],
            ]}
          >
            <p>A coach describes the session they want. The tool drafts a plan with AI. Then the coach draws the drills on a pitch.</p>
          </Scene>
          <Scene
            id="traydo"
            title="And for people who move freight."
            project={PROJECTS.traydo}
            credits={[
              ["I built", "The frontend, with live updates over WebSockets"],
            ]}
          >
            <p>One shipment changes, and every screen has to know. I owned the whole frontend, working directly with the CTO, a backend engineer and a designer.</p>
          </Scene>
        </div>

        <Clip
          {...soundFor("rickshaw")}
          label="An auto-rickshaw at night with a passenger working on a laptop in the back seat"
          line="Bengaluru, at night. Someone is still working."
        />

        <div className="st-block">
          <Scene title="In 8th grade I started two things.">
            <p>Cricket and coding. I did both till 12th, along with studies, and played for my district.</p>
            <p>I was still in school when I went to two hackathons at a college. I was the youngest one there.</p>
            <p>With friends, I spoke in BB Ki Vines dialogues. They were our code words. I used to think: if he can do this, maybe I can too.</p>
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
            <p>In 2019 I joined The Lecture Room as a video editor. Then the pandemic came, and my cousin and I started a talk show on YouTube. We called people and asked them about their lives.</p>
            <p>I learned production, editing and interviewing by doing them.</p>
            <p>My first software job came in 2021. They asked me to build a camera app. Of course they did.</p>
          </Scene>
          <Scene
            title="Casey was there from the start."
            media={<><Film name="life" label="Kapil’s 21-second film: he walks against a moving walkway at Mumbai airport" /><Walkway /></>}
            credits={[
              ["Casey’s film", <a key="casey" href="https://www.youtube.com/watch?v=L9VBpbnXhWk">Life Explained in 27 Seconds</a>],
              ["My tribute", <a key="mine" href="https://www.instagram.com/reel/Dfr4fGFsJz9/">Also on Instagram</a>],
            ]}
          >
            <p>Casey Neistat explained life in 27 seconds. A moving walkway, going the wrong way. He is one of the reasons I make films.</p>
            <p>Years later, at Mumbai airport, I found my own walkway. Mine took 21 seconds. It’s my thank you to him.</p>
          </Scene>
          <Scene title="Then I left home.">
            <p>I left Jodhpur with dreams in my backpack and doubts in my pocket. I came to Mumbai for clarity. I was still confused.</p>
            <p>
              People ask what I really do. <span className={selected ? "st-selected" : undefined}>Cricket, design, films, code?</span> My answer is{" "}
              <button type="button" className="st-link st-inline" aria-pressed={selected} onClick={() => setSelected(!selected)}>Ctrl + A</button>. Select all.
            </p>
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
                ["On X", <a key="watch" href="https://x.com/kapildadhich075/status/2049838588234498130">Watch the aftermovie</a>],
              ]}
            >
              <p>Bitshala took its people to the mountains. They debated and they built. I covered all of it on my own, from the first shot to the final edit.</p>
              <p>I do the same work they do, so I knew what I was looking at.</p>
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
              <p>Years after school, I was standing in front of Bhuvan Bam. I told him an Angry Masterji joke.</p>
              <p>Dreams are not imaginary. They are just a little delayed.</p>
            </Reel>
            <Scene title="On Monday, another bill.">
              <p>I want to keep sitting with people and building what they need.</p>
              <p>If your team has work like that, <a href={EMAIL}>write to me</a>.</p>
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
                ["Video editor", "The Lecture Room, from 2019, and its website later"],
              ]}
            />
            <Credits
              rows={[
                ["Also built", <>CICO, creator search<br />CreatorLedger, iOS and Android<br />CORE<br />Peppermint Productions<br />Elements Media Works</>],
                ["For fun", <>
                  <a href="https://doomsday-name-generator.netlify.app/">Will Return</a>, end credits for anyone<br />
                  <a href="https://mp4titles.netlify.app/">MP4 Titles</a>, subtitles by AI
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
      </main>

      <audio {...music.player} />
      {music.record && (
        <div className="st-music-bar">
          <Disc record={music.record} />
          <strong>{music.record.title}</strong>
          <button type="button" className="st-link" onClick={() => setChoosing(true)}>Change</button>
          <button type="button" className="st-link" onClick={stopMusic}>Stop</button>
        </div>
      )}
      {choosing && <RecordPlayer music={music} onDone={doneChoosing} />}
    </div>
  );
}
