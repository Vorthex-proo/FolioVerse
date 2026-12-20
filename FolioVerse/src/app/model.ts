import { z } from "zod";
export const themes = [
  {
    name: "Kage",
    slug: "kage",
    url: "landing-pages/kage.html",
    color: "#e0231c",
    desc: "A cinematic walk through a mountain temple, from the first gate to the last lantern.",
    role: "Visual artist",
  },
  {
    name: "Complete Shelf",
    slug: "shelf",
    url: "landing-pages/complete-shelf-v2.html",
    color: "#c87046",
    desc: "A tactile bookshelf for editorial work. Pick up a volume, turn its pages and explore the collection.",
    role: "Editorial designer",
  },
  {
    name: "Sylva",
    slug: "sylva",
    url: "landing-pages/inner-green-3d.html",
    color: "#ffffff",
    desc: "A living landscape of moss, ferns and drifting pollen for work inspired by nature.",
    role: "Landscape designer",
  },
  {
    name: "Vanta Rift",
    slug: "vanta",
    url: "sections/section-vanta-rift-gameplay/preview.html",
    color: "#ff9550",
    desc: "A sci-fi project viewer with three interactive transmissions for game art and digital worlds.",
    role: "Concept artist",
    author: "Aksonvady Phomhome",
    source: "https://vanta-rift.aura.build/",
  },
  {
    name: "Étale",
    slug: "etale",
    url: "sections/etale-numeral-plates.html",
    color: "#94bbdf",
    desc: "Three numbered plates pair sculptural typography with motion for a curated project series.",
    role: "Product designer",
    author: "Vannarot Roeung",
    source: "https://tale-52-17.aura.build/",
  },
  {
    name: "Pocket Heroes",
    slug: "pocket",
    url: "sections/section-pocket-heroes/preview.html",
    color: "#ffbd52",
    desc: "A playful character roster and memory challenge to accompany a game art collection.",
    role: "Character artist",
    author: "Aksonvady Phomhome",
    source: "https://pocket-quest.aura.build/",
  },
];
export const basic = ["#e67465", "#e5b476", "#95c4aa", "#a8bafa"];
export const extra = ["#f4a9dc", "#66dfea", "#d1fc73", "#c296fb"];
export const effects = ["Sylva · Portal scan", "Kage · Lantern pulse"];
export const compatible = [[0], [0, 1], [1], [0], [1], [0, 1]];
const text = z.string().max(500),
  image = z
    .string()
    .max(800000)
    .regex(/^(data:image\/jpeg;base64,[a-zA-Z0-9+/=]+)?$/),
  link = z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(500)]);
export const schema = z.object({
  name: text.trim().min(1).max(60),
  headline: text.max(120),
  bio: text,
  photo: image,
  skills: text,
  services: text,
  social: link,
  social2: link,
  email: z.union([z.literal(""), z.email().max(200)]),
  theme: z.number().int().min(0).max(5),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
  projects: z
    .array(z.object({ title: text.max(80), description: text, image, link }))
    .max(7),
});
export type Data = z.infer<typeof schema>;
export function sample(theme: number): Data {
  const t = themes[theme];
  return {
    theme,
    name: "Name",
    headline: t.role,
    bio: "Bio",
    skills: "Skills",
    services: "Services",
    email: "",
    social: "",
    social2: "",
    color: t.color,
    photo: "",
    projects: ["Project title 1", "Project title 2", "Project title 3"].map((title, i) => ({
      title,
      description: [
        "Project description",
        "Project description",
        "Project description",
      ][i],
      link: "",
      image: "",
    })),
  };
}
