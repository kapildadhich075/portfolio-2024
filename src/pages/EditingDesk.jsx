import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./editing-desk.css";
import projects from "./project-gallery.json";

const groups = [
  { id: "engineering", title: "Engineering", items: [
    ["TCH Financials", "I built the workflows behind campaign tracking, creator billing and profit reporting."],
    ["8lete", "Tools for coaches to plan training sessions with AI and draw drills on an interactive pitch."],
    ["Traydo", "I owned the frontend of a shipping product used by freight forwarders, importers and exporters."],
  ] },
  { id: "films", title: "Films" },
  { id: "experiments", title: "Experiments", items: [
    ["Will Return", "A Three.js experiment that turns a name into a cinematic end-credit sequence.", "https://doomsday-name-generator.netlify.app/"],
    ["Set My Fielding", "An interactive cricket experiment.", "/fielding"],
  ] },
];

const films = [
  { title: "BOSS Summit", image: "bitshala", credit: "Bitshala · Dharamshala", description: "A few days with the people building at Bitshala. I made this short film from my time at the summit.", url: "https://x.com/kapildadhich075/status/2049838588234498130" },
  { title: "Meeting Bhuvan Bam", image: "bb", hasPlayIcon: true, credit: "681,641 plays", description: "My friends and I used to repeat Angry Masterji jokes at school. Years later, I told one to Bhuvan himself.", quote: "This is beautifully documented 🥹❤️ GREAT JOB!!!", url: "https://www.instagram.com/p/DVsaTJwDkOk/" },
  { title: "Apnapan", image: "apnapan", hasPlayIcon: true, credit: "589,805 plays", description: "When did you stop asking for water at a friend’s house and start pouring your own?", url: "https://www.instagram.com/p/DdmahaPsThL/" },
];

function FilmSection() {
  return <section id="films" className="film-section" aria-labelledby="film-heading">
    <h2 id="film-heading">Films</h2>
    <div className="film-covers">{films.map(film => <figure key={film.image}>
      <a href={film.url}><img src={'/work/'+film.image+'.jpg'} alt={film.title+' cover frame'} />{!film.hasPlayIcon && <span className="film-play" aria-hidden="true">▶</span>}<span className="sr-only">Watch {film.title}</span></a>
      <figcaption><small>{film.credit}</small><h3><a href={film.url}>{film.title} ↗</a></h3><p>{film.description}</p>
      {film.quote && <blockquote>“{film.quote}” <cite>— @heetaraina on Instagram</cite></blockquote>}</figcaption>
    </figure>)}</div>
    <p className="film-date">Instagram plays as of 20 December 2026.</p>
  </section>;
}

export default function EditingDesk() {
  const { hash } = useLocation();
  useEffect(() => { document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  return <main className="kd-home">
    <iframe title="Squish Face · Kapil Dadhich" src="/squish/index.html" className="kd-squish" />
    <section className="kd-work" id="work">
      <header id="about"><div><p className="eyeline">Kapil Dadhich · Mumbai</p><h2>Behind the camera.<br/>Inside the code.</h2><p>I started editing at The Lecture Room in 2019. Later, I built the site where the team publishes its work.</p></div><a href="/kapil-resume.pdf">Résumé ↗</a></header>
      <div className="feature-spread">
        <div className="lead-story"><img src={projects[1].image} alt="The Lecture Room Edits website homepage"/><div><small>Software · The Lecture Room</small><h3>TLR Edits</h3><p>I built the React site and connected Contentful so the team could update its work.</p></div></div>
        <a className="film-story" href="/Automatic.MP4"><img src="/work/perspective.jpg" alt="Frame from Perspective"/><div><small>Short film · Mumbai</small><h3>Perspective ↗</h3><p>A city seen through solitude and chaos.</p></div></a>
      </div>
      <nav className="work-index" aria-label="Work categories">{groups.map(group => <a key={group.id} href={'#'+group.id}>{group.title} ↓</a>)}</nav>
      <section className="contact-sheet" aria-label="Project screenshots and films">
        {projects.filter(p=>p.title!=="TLR Edits").map(p=><a key={p.title} href={p.url}><img loading="lazy" src={p.image} alt={p.title+" project screenshot"}/><strong>{p.title} ↗</strong></a>)}
        <a href="/portfolio-1.mp4"><img loading="lazy" src="/work/alone.jpg" alt="Frame from You’re Not Alone"/><strong>You’re Not Alone · Watch film ↗</strong></a>
      </section>
      {groups.map(group => group.id === "films" ? <FilmSection key="films" /> : <section id={group.id} key={group.id} aria-label={group.title}>
        {group.items.map(([name, description, url], index) => <article key={name}><p className="kd-credit">{index === 0 && group.title}</p><div><h3>{name}</h3><p>{description}</p></div>{url && <a href={url} aria-label={'Open '+name}>{group.id === "films" ? "View film" : "Try it"} ↗</a>}</article>)}
      </section>)}
      <footer><a href="mailto:kapildadhich075@gmail.com">kapildadhich075@gmail.com ↗</a></footer>
    </section>
  </main>;
}
