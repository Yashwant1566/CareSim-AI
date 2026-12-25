import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  ChartNoAxesColumn,
  Menu,
  Mic,
  MessageCircleHeart,
  Play,
  Square,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clients } from "./data/mockData.js";
import Room from "./components/Room.jsx";
import VoiceMeter from "./components/VoiceMeter.jsx";
import {
  Brand,
  IconButton,
  Action,
  Dialog,
} from "./components/Controls.jsx";
import useSpeechSynthesis from "./hooks/useSpeechSynthesis.js";
import ClientPortrait from "./components/ClientPortrait.jsx";

gsap.registerPlugin(ScrollTrigger);
const guide = [
  [
    Mic,
    "Speak in your own words",
    "Use the microphone, check the words and send. You can also type at any time.",
  ],
  [
    MessageCircleHeart,
    "Listen for what matters",
    "Give Margaret space to say how she feels. Explore her preferences and respect her answer.",
  ],
  [
    BookOpen,
    "Reflect on the exchange",
    "Review specific moments, compare notes and return to a conversation to try a different approach.",
  ],
];

export default function Landing({
  start,
  progress,
  still,
  user,
  account,
  checking,
}) {
  const [menu, setMenu] = useState(false);
  const { supported, speak, speaking, cancel, beat, voiceError } =
    useSpeechSynthesis();
  const root = useRef(null);
  const margaret = clients[0];
  function go(id) {
    setMenu(false);
    requestAnimationFrame(() =>
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: still ? "instant" : "smooth" }),
    );
  }
  useLayoutEffect(() => {
    if (still) return;
    const ctx = gsap.context(() => {
      gsap.from(".intro-copy > *, .nameplate", {
        opacity: 0,
        y: 22,
        duration: 0.72,
        stagger: 0.075,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
      gsap.to(".room-image", {
        scale: 1.08,
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.from(".guide article", {
        opacity: 0,
        y: 30,
        stagger: 0.13,
        duration: 0.75,
        scrollTrigger: { trigger: ".guide", start: "top 84%", once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [still]);
  const links = (
    <>
      <button onClick={() => go("home")} className="active">
        Home
      </button>
      <button onClick={() => go("how")}>How it works</button>
      <button onClick={() => go("cases")}>Practice room</button>
    </>
  );
  return (
    <div ref={root}>
      <section className="hero" id="home">
        <Room
          hero
          client={margaret}
          still={still}
          phase={speaking ? "speaking" : "idle"}
          beat={beat}
        />
        <header className="topbar">
          <Brand onClick={() => go("home")} />
          <nav>{links}</nav>
          <div className="tools">
            {user && (
              <button className="glass progress-link" onClick={progress}>
                <ChartNoAxesColumn size={18} />
                My progress
              </button>
            )}
            <button
              className="glass account-link"
              disabled={checking}
              onClick={() => {
                cancel();
                account();
              }}
            >
              {checking ? "…" : user ? "Account" : "Sign in"}
            </button>
            <IconButton
              className="menu"
              label="Open navigation"
              onClick={() => setMenu(true)}
            >
              <Menu />
            </IconButton>
          </div>
        </header>
        <div className="intro-copy">
          <div className="eyebrow">
            <span className="accent-line" />
            Elderly care simulation
          </div>
          <h1>
            Practise Care.
            <br />
            <em>Build Empathy.</em>
          </h1>
          <p>
            Build confidence in difficult care conversations with Margaret, an
            AI-powered virtual resident.
          </p>
          <div className="intro-actions">
            <Action
              still={still}
              disabled={checking}
              onClick={() => {
                cancel();
                start();
              }}
            >
              Begin Simulation <ArrowRight size={21} />
            </Action>
            {supported && (
              <button
                className="sample"
                onClick={() =>
                  speaking ? cancel() : speak(margaret.openingLine)
                }
              >
                <span>
                  {speaking ? (
                    <Square size={13} fill="currentColor" />
                  ) : (
                    <Play size={14} fill="currentColor" />
                  )}
                </span>
                {speaking ? "Stop preview" : "Hear Margaret"}
              </button>
            )}
          </div>
          {voiceError && <small role="alert">{voiceError}</small>}
        </div>
        <div className="nameplate glass">
          <div>
            <strong>Margaret Ellis</strong>
            <span>
              82 years old <b>·</b> Virtual resident
            </span>
          </div>
          <VoiceMeter speaking={speaking} beat={beat} still={still} />
        </div>
        <button className="explore" onClick={() => go("how")}>
          <span>
            <ArrowDown size={16} />
          </span>
          Scroll to explore
        </button>
      </section>
      <section id="how" className="guide wrap">
        <div className="eyebrow">
          <span className="accent-line" />
          How it works
        </div>
        <h2>
          A conversation at <em>her pace.</em>
        </h2>
        <div className="steps">
          {guide.map(([Icon, title, text], i) => (
            <article key={title}>
              <Icon />
              <small>0{i + 1}</small>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="cases" className="cases wrap">
        <div className="eyebrow">
          <span className="accent-line" />
          Practice room
        </div>
        <h2>
          Choose a <em>conversation.</em>
        </h2>
        {clients.map((c) => (
          <button
            key={c.id}
            className="case"
            disabled={checking}
            onClick={() => {
              cancel();
              start(c);
            }}
          >
            <span className="case-photo">
              {c === margaret ? (
                <img src="/margaret.webp" alt="" />
              ) : (
                <ClientPortrait client={c} />
              )}
            </span>
            <span>
              <strong>
                {c.name}, {c.age}
              </strong>
              <small>
                {c.difficulty} ·{" "}
                {c === margaret ? "Live AI" : "Guided practice"}
              </small>
            </span>
            <span>
              {c.concern}
              <small>{c.openingLine}</small>
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </section>
      <footer className="wrap">
        <Brand onClick={() => go("home")} />
        <span>
          Fictional residents for skills training. Not therapy or a clinical
          assessment.
        </span>
      </footer>
      {menu && (
        <Dialog title="CareSim AI" close={() => setMenu(false)}>
          <nav className="menu-links">
            {links}
            <button
              disabled={checking}
              onClick={() => {
                setMenu(false);
                progress();
              }}
            >
              My progress
            </button>
          </nav>
        </Dialog>
      )}
    </div>
  );
}
