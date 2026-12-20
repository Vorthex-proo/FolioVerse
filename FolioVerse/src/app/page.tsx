"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Play,
  Menu,
  X,
  Maximize2,
  Check,
} from "lucide-react";
import { themes, sample } from "./model";
import { Portfolio, Scene } from "./scene";
const num = (i: number) => String(i + 1).padStart(2, "0");
export default function Home() {
  const [index, pick] = useState(0),
    [preview, view] = useState(-1),
    [open, menu] = useState(false),
    [playing, play] = useState(-1);
  const dialog = useRef<HTMLDialogElement>(null),
    rail = useRef<HTMLDivElement>(null),
    hero = useRef<HTMLDivElement>(null);
  const t = themes[index];
  function choose(i: number) {
    const n = (i + 6) % 6;
    pick(n);
    const row = rail.current,
      card = row?.children[n] as HTMLElement;
    if (row && card)
      row.scrollTo({
        left: card.offsetLeft - row.clientWidth / 2 + card.clientWidth / 2,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }
  function show(i: number) {
    play(-1);
    view(i);
    dialog.current?.showModal();
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (dialog.current?.open || window.scrollY > innerHeight * 0.6) return;
      if (e.key === "ArrowRight") choose(index + 1);
      if (e.key === "ArrowLeft") choose(index - 1);
      if (e.key === "Escape") menu(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index]);
  return (
    <main>
      <div
        className="hero"
        ref={hero}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") {
            hero.current?.style.setProperty(
              "--dx",
              (e.clientX / innerWidth - 0.5) * -14 + "px",
            );
            hero.current?.style.setProperty(
              "--dy",
              (e.clientY / innerHeight - 0.5) * -10 + "px",
            );
          }
        }}
      >
        <div key={index} className={"art art" + index}>
          <div style={{ backgroundImage: `url(/${t.slug}.jpg)` }} />
        </div>
        <nav className="nav">
          <a className="brand" href="/">
            <svg
              width="37"
              height="34"
              viewBox="0 0 37 34"
              fill="currentColor"
              aria-hidden
            >
              <path d="M13 2h24l-4 8H9zM8 13h21l-4 8H4zM3 24h10l-4 8H0z" />
            </svg>
            Folioverse
          </a>
          <div
            className={"links " + (open ? "open" : "")}
            onClick={() => menu(false)}
          >
            <a href="#themes">Themes</a>
            <a href="#how">How It Works</a>
            <a href="#pricing">Pricing</a>
          </div>
          <a className="pill white create" href={"/edit?theme=" + index}>
            Create Portfolio <ArrowUpRight />
          </a>
          <button
            className="burger"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => menu(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </nav>
        <div className="heroMain">
          <div className="copy">
            <h1>
              Your work
              <br />
              deserves its
              <br />
              <em>
                own world<span>.</span>
              </em>
            </h1>
            <p>Create an interactive portfolio that feels like you.</p>
            <div className="actions">
              <a className="pill white" href="#themes">
                Explore Themes <ArrowDown />
              </a>
              <a className="pill ghost" href="#how">
                <Play size={15} fill="currentColor" /> How It Works
              </a>
            </div>
          </div>
          <div className="switcher">
            <button
              className="feature"
              onClick={() => show(index)}
              aria-label={"Preview " + t.name}
            >
              <span>
                <i />
                LIVE PREVIEW
              </span>
              <b>
                {t.name} <Maximize2 size={17} />
              </b>
            </button>
            <button
              className="circle"
              aria-label="Previous theme"
              onClick={() => choose(index - 1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="circle"
              aria-label="Next theme"
              onClick={() => choose(index + 1)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div className="rail" ref={rail}>
          {themes.map((a, i) => (
            <button
              key={i}
              aria-pressed={index === i}
              className={"tile " + (index === i ? "active" : "")}
              onClick={() => choose(i)}
            >
              <img alt="" src={"/" + a.slug + ".jpg"} />
              <span>{a.name}</span>
              {index === i && <i />}
            </button>
          ))}
        </div>
      </div>
      <section className="block" id="themes">
        <small>01　 /　 COLLECTION</small>
        <h2>
          Explore themes<span>.</span>
        </h2>
        {themes.map((a, i) => (
          <div key={i} className="themeRow">
            <div className="stage">
              {playing === i ? (
                <Scene data={sample(i)} compact />
              ) : (
                <button
                  className="poster"
                  aria-label={"Play " + a.name + " inline"}
                  onClick={() => play(i)}
                >
                  <img src={"/" + a.slug + ".jpg"} alt="" loading="lazy" />
                  <span className="circle">
                    <Play fill="currentColor" />
                  </span>
                </button>
              )}
            </div>
            <div>
              <small>
                {num(i)}　/　{i < 3 ? "IMMERSIVE PAGE" : "FEATURED SECTION"}
              </small>
              <h3>{a.name}</h3>
              <p>{a.desc}</p>
              {a.author && (
                <a className="credit" href={a.source}>
                  Section by {a.author} · Aura ↗
                </a>
              )}
              <div className="actions">
                <button className="pill ghost" onClick={() => show(i)}>
                  Preview Theme
                </button>
                <a className="pill white" href={"/edit?theme=" + i}>
                  Use This Theme <ArrowUpRight />
                </a>
              </div>
            </div>
          </div>
        ))}
      </section>
      <section className="block" id="how">
        <small>02　 /　 PROCESS</small>
        <h2>
          How it works<span>.</span>
        </h2>
        <div className="steps">
          {["Pick your world", "Make it yours", "Share your work"].map(
            (s, i) => (
              <div key={i}>
                <small>0{i + 1}</small>
                <h3>{s}</h3>
                <p>
                  {
                    [
                      "Play a scene or preview the full portfolio, then choose Use This Theme.",
                      "Add your story, projects and colors. Check the live desktop and mobile layouts.",
                      "Publish a public page and copy its link. Return in the same browser to update or unpublish.",
                    ][i]
                  }
                </p>
              </div>
            ),
          )}
        </div>
      </section>
      <section className="block" id="pricing">
        <small>03　 /　 PLANS</small>
        <h2>
          Pricing<span>.</span>
        </h2>
        <div className="steps">
          {["Free", "Premium demo"].map((s, i) => (
            <div key={i}>
              <h3>{s}</h3>
              {(i
                ? [
                    "Preview additional palettes",
                    "Try compatible cross-theme effects",
                    "Preview only · No checkout or subscription",
                  ]
                : [
                    "All six themes with native motion",
                    "Portfolio editor and basic palettes",
                    "Public portfolio link",
                  ]
              ).map((v) => (
                <p key={v}>
                  <Check size={16} /> {v}
                </p>
              ))}
              <a
                className="pill white"
                href={"/edit?theme=" + index + (i ? "&demo=1" : "")}
              >
                {i ? "Try demo" : "Create Portfolio"} <ArrowUpRight />
              </a>
            </div>
          ))}
        </div>
      </section>
      <footer className="end">
        <a href="#">Folioverse ↑</a>
        <a href="/credits.txt">Credits & licenses</a>
      </footer>
      <dialog ref={dialog} onClose={() => view(-1)}>
        {preview >= 0 && (
          <>
            <div className="bar">
              <b>{themes[preview].name}</b>
              <a className="pill white" href={"/edit?theme=" + preview}>
                Use This Theme <ArrowUpRight />
              </a>
              <button
                aria-label="Close preview"
                className="circle"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <div className="scroll">
              <Portfolio data={sample(preview)} />
            </div>
          </>
        )}
      </dialog>
    </main>
  );
}
