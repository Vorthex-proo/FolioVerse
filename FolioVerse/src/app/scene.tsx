"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { themes, type Data } from "./model";
import { ArrowDown, ArrowUpRight, Play, Pause } from "lucide-react";
function adapt(doc: Document, d: Data) {
  const q = (s: string) => doc.querySelector(s),
    put = (s: string, v: string) => {
      const el = q(s);
      if (el && el.textContent !== v) el.textContent = v;
    };
  const each = (s: string, f: (node: Element, i: number) => void) =>
    doc.querySelectorAll(s).forEach(f);
  const clip = (s: string, n: number) =>
    s.length > n ? s.slice(0, n - 1) + "…" : s;
  const name = clip(d.name, 32),
    title = clip(d.headline, 50),
    bio = clip(d.bio, 122),
    p = d.projects;
  let style = doc.getElementById("fv-style");
  if (!style) {
    style = doc.createElement("style");
    style.id = "fv-style";
    doc.head.append(style);
  }
  style.textContent = `:root{--fv:${d.color}} :focus-visible{outline:3px solid var(--fv)!important;outline-offset:3px} .brand svg circle{fill:var(--fv)} .h-hero,.headline,.selection__title{overflow-wrap:anywhere} .h-hero{letter-spacing:-.012em}.hero-sub{font-size:clamp(14px,1.2vw,17px)} .headline{letter-spacing:-.006em;color:var(--fv)} .editorial-identity strong,.h-hero .mask-line:last-child,.pq-world-kicker,.system-panel #system-kicker{color:var(--fv)}.selection__title{font-family:'Iowan Old Style',Georgia,serif;font-weight:400;letter-spacing:-.055em;font-size:clamp(28px,4.5vw,60px)}.selection__note{font:400 12px Inter,sans-serif}`;
  if (d.theme === 0) {
    put(".brand-tx b", clip(name, 18));
    put(".brand-tx i", "Selected work");
    const lines = name.split(" ");
    each(".h-hero .mask-line span", (e, i) => {
      e.textContent = [
        clip(lines[0], 16),
        clip(lines.slice(1).join(" "), 16),
        clip(title, 18),
      ][i];
    });
    put(".hero-sub", bio);
    put("#gate h2", title);
    put("#gate .lead", d.bio);
    put("#gate .body", d.skills);
    put("#pathways h2", "Selected projects");
    put("#pathways .body-lg", d.services);
    each(".card-lab b", (e, i) => {
      if (p[i]) e.textContent = clip(p[i].title, 24);
    });
    each(".card-meta span:first-child", (e, i) => {
      if (p[i]) e.textContent = clip(p[i].description, 36);
    });
  }
  if (d.theme === 1) {
    put(".editorial-identity strong", name);
    put(".editorial-identity span", title);
    (
      doc.defaultView as
        (Window & { portfolioBooks?: (x: Data["projects"]) => void }) | null
    )?.portfolioBooks?.(p);
  }
  if (d.theme === 2) {
    const words = name.split(" ");
    put(".headline span:first-child i", clip(words[0], 14));
    put(
      ".headline span:last-child i",
      clip(words.slice(1).join(" ") || title, 15),
    );
    put(".lede", clip(title + " · " + bio, 104));
    put(".label", "About me");
    put("h2", clip(title, 23));
    put(".liquid-button--explore .lbl", "Selected work");
    put(".card--stove .label", "Featured work");
    put(".card--stove h2", clip(p[0]?.title || title, 22));
    q(".liquid-button--play")?.setAttribute("aria-label", "Browse projects");
  }
  if (d.theme === 3) {
    put(".eyebrow", title);
    put("h2", name);
    each("[role=tab]", (el, i) => {
      const text = el.childNodes[1];
      if (text?.nodeType === 3)
        text.nodeValue =
          " " + clip(p[i]?.title || "Project " + (i + 1), 16) + " ";
    });
    const active = Array.from(doc.querySelectorAll("[role=tab]")).findIndex(
      (e) => e.getAttribute("aria-selected") === "true",
    );
    put("#system-title", p[active]?.title || "Project " + (active + 1));
    put("#system-text", p[active]?.description || "");
    put("#system-kicker", "Selected work");
  }
  if (d.theme === 4) {
    put(".kick", name + " · Selected work");
    put(".fline", name + " · " + title);
    each(
      ".card .cap",
      (e, i) => (e.textContent = p[i]?.title || "Project " + (i + 1)),
    );
    each(
      ".card p",
      (e, i) => (e.textContent = clip(p[i]?.description || "", 110)),
    );
  }
  if (d.theme === 5) {
    put(".pq-world-kicker", name + " · " + title);
    put(".pq-world-intro p", bio);
  }
}
export function Scene({
  data,
  compact = false,
  effect = -1,
}: {
  data: Data;
  compact?: boolean;
  effect?: number;
}) {
  const box = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLIFrameElement>(null);
  const [visible, show] = useState(false),
    [motion, set] = useState(false),
    [loaded, ready] = useState(false),
    [problem, fail] = useState(false);
  const t = themes[data.theme];
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => set(!mq.matches);
    update();
    mq.addEventListener("change", update);
    const ob = new IntersectionObserver(
      ([entry]) => show(entry.isIntersecting),
      { threshold: 0.02 },
    );
    ob.observe(box.current!);
    return () => {
      mq.removeEventListener("change", update);
      ob.disconnect();
    };
  }, []);
  const [awake, active] = useState(true);
  useEffect(() => {
    const update = () => active(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const run = awake && visible && motion && !problem;
  useEffect(() => {
    if (!run) {
      ready(false);
      return;
    }
    if (!loaded) {
      const timer = setTimeout(() => fail(true), 25000);
      return () => clearTimeout(timer);
    }
  }, [run, loaded]);
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!doc || !loaded || !run) return;
    const render = () => adapt(doc, data);
    render();
    const action = (e: Event) => {
      if (data.theme === 3) render();
      if (
        data.theme === 2 &&
        e.type === "click" &&
        (e.target as Element)?.closest?.(".liquid-button,.knob,.scroll")
      )
        box.current?.nextElementSibling?.scrollIntoView();
    };
    doc.addEventListener("click", action);
    doc.addEventListener("keydown", action);
    const timer = setTimeout(render, 650);
    return () => {
      clearTimeout(timer);
      doc.removeEventListener("click", action);
      doc.removeEventListener("keydown", action);
    };
  }, [loaded, data, run]);
  return (
    <div
      className={"scene " + (compact ? "compact" : "")}
      ref={box}
      style={{ backgroundImage: `url(/${t.slug}.jpg)` }}
    >
      {run && (
        <iframe
          ref={frame}
          title={t.name + " interactive scene"}
          src={
            data.theme === 1
              ? "/landing-pages/portfolio-shelf.html"
              : "/" + t.url + (compact && data.theme === 0 ? "?q=low" : "")
          }
          onLoad={() => {
            const doc = frame.current?.contentDocument;
            if (
              !doc?.body ||
              doc.body.textContent?.trim().startsWith("WebGL2 is required")
            )
              fail(true);
            else ready(true);
          }}
          onError={() => fail(true)}
        />
      )}
      {run && !loaded && <span className="load">Loading {t.name}…</span>}
      {problem && <span className="load">Scene unavailable · Static view</span>}
      {run && effect >= 0 && <div aria-hidden className={"fx fx" + effect} />}
      <button
        className="pause circle"
        aria-label={run ? "Pause scene" : "Play scene"}
        onClick={() => {
          fail(false);
          set(!run);
        }}
      >
        {run ? <Pause size={15} /> : <Play size={15} />}
      </button>
    </div>
  );
}
export function Portfolio({
  data: d,
  effect = -1,
}: {
  data: Data;
  effect?: number;
}) {
  const t = themes[d.theme];
  const valid = (url: string) => /^https?:\/\//i.test(url);
  return (
    <article className="folio" style={{ "--accent": d.color } as CSSProperties}>
      <header className="fnav">
        <strong>{d.name}</strong>
        <a href="#work">
          Work <ArrowDown size={14} />
        </a>
      </header>
      <Scene data={d} key={d.theme} effect={effect} />
      <section id="work" className="work">
        {d.photo && <img className="avatar" src={d.photo} alt={d.name} />}
        <small>{d.headline}</small>
        <h1>{d.name || "Your name"}</h1>
        <p>{d.bio}</p>
        {d.skills && (
          <p>
            <b>Skills</b>　{d.skills}
          </p>
        )}
        {d.services && (
          <p>
            <b>Services</b>　{d.services}
          </p>
        )}
        <h2>Selected work</h2>
        {!d.projects.length && <p>No projects yet.</p>}
        {d.projects.map((p, i) => (
          <div className="project" key={i}>
            {p.image && <img src={p.image} alt={p.title} />}
            <div>
              <small>0{i + 1}</small>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              {valid(p.link) && (
                <a href={p.link} target="_blank" rel="noreferrer">
                  View project <ArrowUpRight />
                </a>
              )}
            </div>
          </div>
        ))}
        <footer>
          {d.email && <a href={"mailto:" + d.email}>{d.email}</a>}
          {[d.social, d.social2].map(
            (l, i) =>
              valid(l) && (
                <a key={i} href={l} target="_blank" rel="noreferrer">
                  {l.replace(/^https?:\/\//, "")} ↗
                </a>
              ),
          )}
        </footer>
        <p className="credit">
          {t.author && (
            <>
              <a href={t.source}>
                {t.name} section by {t.author} · Aura
              </a>{" "}
              /{" "}
            </>
          )}
          <a href="https://threeui.com">ThreeUI</a> ·{" "}
          <a href="/LICENSE.txt">MIT</a> · <a href="/">Folioverse</a>
        </p>
      </section>
    </article>
  );
}
