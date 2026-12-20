"use client";
import { useEffect, useState, useRef } from "react";
import {
  ArrowLeft,
  Monitor,
  Smartphone,
  Check,
  Copy,
  ArrowUpRight,
  Trash2,
  X,
  Plus,
} from "lucide-react";
import {
  themes,
  sample,
  compatible,
  type Data,
  effects,
  basic,
  extra,
} from "../model";
import { Portfolio } from "../scene";
export default function Studio({
  theme,
  demo,
}: {
  theme: number;
  demo: boolean;
}) {
  const key = "fv:" + theme,
    t = themes[theme];
  const [d, set] = useState(sample(theme)),
    [effect, choose] = useState(-1),
    [mobile, device] = useState(false),
    [preview, show] = useState(false),
    [ready, start] = useState(false),
    [url, share] = useState(""),
    [error, warn] = useState(""),
    [saving, save] = useState(false),
    [copied, copy] = useState(false),
    [status, report] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const premium = effect >= 0 || extra.includes(d.color);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) set(JSON.parse(raw));
      share(localStorage.getItem(key + "url") || "");
    } catch {
      report("Storage unavailable");
    }
    start(true);
  }, [key]);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(key, JSON.stringify(d));
        report("Draft saved on this device");
      } catch {
        report("Draft not saved · storage full");
      }
    }
  }, [d, key, ready]);
  const patch = (v: Partial<Data>) => {
    set((old) => ({ ...old, ...v }));
    warn("");
  };
  function project(i: number, v: Partial<Data["projects"][0]>) {
    set((old) => ({
      ...old,
      projects: old.projects.map((p, j) => (j === i ? { ...p, ...v } : p)),
    }));
  }
  function field(
    label: string,
    value: string,
    change: (s: string) => void,
    max = 500,
    multi = false,
  ) {
    return (
      <label key={label}>
        {label}
        {multi ? (
          <textarea
            value={value}
            maxLength={max}
            onChange={(e) => change(e.target.value)}
          />
        ) : (
          <input
            value={value}
            maxLength={max}
            onChange={(e) => change(e.target.value)}
          />
        )}
      </label>
    );
  }
  function input(
    k:
      | "name"
      | "headline"
      | "bio"
      | "skills"
      | "services"
      | "email"
      | "social"
      | "social2",
    label: string,
  ) {
    return field(
      label,
      d[k],
      (v) => patch({ [k]: v }),
      k === "name" ? 60 : k === "headline" ? 120 : k === "email" ? 200 : 500,
      k === "bio",
    );
  }
  function image(label: string, value: string, change: (v: string) => void) {
    return (
      <div className="upload">
        <label>
          {label}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              try {
                if (file.size > 12000000) throw Error();
                const bitmap = await createImageBitmap(file),
                  scale = Math.min(
                    1,
                    1000 / Math.max(bitmap.width, bitmap.height),
                  ),
                  canvas = document.createElement("canvas");
                canvas.width = bitmap.width * scale;
                canvas.height = bitmap.height * scale;
                canvas
                  .getContext("2d")!
                  .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
                bitmap.close();
                change(canvas.toDataURL("image/jpeg", 0.78));
              } catch {
                warn("Choose a valid JPG, PNG or WebP under 12 MB.");
              }
            }}
          />
        </label>
        {value && (
          <button onClick={() => change("")} aria-label={"Remove " + label}>
            <Trash2 size={17} />
          </button>
        )}
      </div>
    );
  }
  async function publish(remove = false) {
    save(true);
    warn("");
    copy(false);
    try {
      const r = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(remove ? { theme, remove } : d),
      });
      const body = await r.json();
      if (!r.ok) {
        warn(body.error);
        return;
      }
      const link = remove ? "" : location.origin + "/p/" + body.id;
      share(link);
      try {
        localStorage.setItem(key + "url", link);
      } catch {}
      if (remove) modal.current?.close();
      else modal.current?.showModal();
    } catch {
      warn("Unable to publish. Check your connection and image sizes.");
    } finally {
      save(false);
    }
  }
  function colors(options: string[]) {
    return (
      <div className="colors">
        {options.map((color) => (
          <button
            key={color}
            aria-label={"Color " + color}
            aria-pressed={d.color === color}
            style={{ background: color }}
            onClick={() => patch({ color })}
          >
            {d.color === color && <Check size={18} />}
          </button>
        ))}
      </div>
    );
  }
  return (
    <main className={"studio " + (preview ? "previewing" : "")}>
      <div className="bar">
        <a href="/#themes" aria-label="Back to themes">
          <ArrowLeft />
        </a>
        <b>Folioverse</b>
        <span className="saved">{status}</span>
        <button
          className="mobileOnly pill ghost"
          onClick={() => show(!preview)}
        >
          {preview ? "Edit" : "Preview"}
        </button>
        <button
          className="pill white"
          disabled={saving || premium}
          onClick={() => publish()}
        >
          {saving ? "Saving…" : url ? "Update" : "Publish"} <ArrowUpRight />
        </button>
      </div>
      <div className="workspace">
        <aside>
          <label>
            Theme
            <select
              value={theme}
              onChange={(e) => location.assign("/edit?theme=" + e.target.value)}
            >
              {themes.map((a, i) => (
                <option value={i} key={i}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <p>
            Publishing makes your details public. Manage one page per theme in
            this browser only. Clearing cookies removes editing access.
          </p>
          {url && (
            <button
              className="manage"
              onClick={() => modal.current?.showModal()}
            >
              Manage public link ↗
            </button>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {premium && (
            <p className="error">
              Premium demo · Preview only.{" "}
              <button
                onClick={() => {
                  choose(-1);
                  patch({ color: t.color });
                }}
              >
                Restore free settings
              </button>
            </p>
          )}
          <details open={!demo}>
            <summary>Profile</summary>
            {input("name", "Name")}
            {input("headline", "Headline")}
            {input("bio", "Short bio")}
            {image("Profile photo", d.photo, (photo) => patch({ photo }))}
          </details>
          <details>
            <summary>Skills & services</summary>
            {input("skills", "Skills")}
            {input("services", "Services")}
          </details>
          <details>
            <summary>Projects ({d.projects.length})</summary>
            <p>
              Projects appear below the scene. Scroll the preview or select Work
              to view them.
            </p>
            {!d.projects.length && <p>No projects yet.</p>}
            {d.projects.map((p, i) => (
              <div className="editProject" key={i}>
                <button
                  aria-label={"Delete project " + (i + 1)}
                  onClick={() =>
                    patch({ projects: d.projects.filter((_, j) => j !== i) })
                  }
                >
                  <Trash2 size={16} />
                </button>
                {field(
                  "Title " + (i + 1),
                  p.title,
                  (title) => project(i, { title }),
                  80,
                )}
                {field(
                  "Description",
                  p.description,
                  (description) => project(i, { description }),
                  500,
                  true,
                )}
                {image("Project image", p.image, (image) =>
                  project(i, { image }),
                )}
                {field("Link (https://)", p.link, (link) =>
                  project(i, { link }),
                )}
              </div>
            ))}
            {d.projects.length < 7 && (
              <button
                className="pill ghost"
                onClick={() =>
                  patch({
                    projects: [
                      ...d.projects,
                      { title: "", image: "", description: "", link: "" },
                    ],
                  })
                }
              >
                <Plus /> Add project
              </button>
            )}
          </details>
          <details>
            <summary>Contact & social links</summary>
            {input("email", "Contact email")}
            {input("social", "Social URL (https://)")}
            {input("social2", "Second social URL (https://)")}
          </details>
          <details open>
            <summary>Theme color</summary>
            {colors([t.color, ...basic])}
          </details>
          <details open={demo}>
            <summary>Premium demo</summary>
            <p>
              Extra colors and compatible effects for {t.name}. Preview only, no
              payments.
            </p>
            {colors(extra)}
            <label>
              Additional animation
              <select value={effect} onChange={(e) => choose(+e.target.value)}>
                <option value={-1}>Native motion only</option>
                {compatible[theme].map((i) => (
                  <option key={i} value={i}>
                    {effects[i]}
                  </option>
                ))}
              </select>
            </label>
          </details>
        </aside>
        <div className="canvas">
          <div className="devices">
            <button
              aria-label="Desktop"
              aria-pressed={!mobile}
              onClick={() => device(false)}
            >
              <Monitor size={19} />
            </button>
            <button
              aria-label="Mobile"
              aria-pressed={mobile}
              onClick={() => device(true)}
            >
              <Smartphone size={19} />
            </button>
          </div>
          <div className={"viewport " + (mobile ? "phone" : "")}>
            {ready && <Portfolio data={d} effect={effect} />}
          </div>
        </div>
      </div>
      <dialog className="share" ref={modal}>
        <button
          className="close"
          aria-label="Close"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        <h2>Your portfolio is live</h2>
        <a href={url} target="_blank" rel="noreferrer">
          {url}
        </a>
        <button
          className="pill white"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              copy(true);
            } catch {
              warn("Select the link above to copy it manually.");
            }
          }}
        >
          <Copy />
          {copied ? "Copied" : "Copy link"}
        </button>
        <button
          className="pill ghost"
          disabled={saving}
          onClick={() => publish(true)}
        >
          Unpublish
        </button>
        {error && <p role="alert">{error}</p>}
      </dialog>
    </main>
  );
}
