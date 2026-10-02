import fs from "node:fs";
import path from "node:path";

// Posts live as Markdown in /content/blog. The filename is the URL slug and is
// served from the site root (/{slug}), matching the current site, so migrated
// posts keep their addresses.

export type Block =
  | { type: "h2" | "h3" | "p"; text: string }
  | { type: "ul"; items: string[] };

export type Post = {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
  author: string;
  minutes: number;
  blocks: Block[];
};

const DIR = path.join(process.cwd(), "content", "blog");

function parse(slug: string, raw: string): Post {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(raw);
  const meta: Record<string, string> = {};
  for (const line of (match?.[1] ?? "").split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"|"$/g, "");
  }
  const body = (match?.[2] ?? raw).trim();

  const blocks: Block[] = [];
  for (const chunk of body.split(/\n{2,}/)) {
    const text = chunk.trim();
    if (!text) continue;
    if (text.startsWith("### ")) blocks.push({ type: "h3", text: text.slice(4) });
    else if (text.startsWith("## ")) blocks.push({ type: "h2", text: text.slice(3) });
    else if (/^[-*] /.test(text))
      blocks.push({ type: "ul", items: text.split("\n").map((l) => l.replace(/^[-*] /, "").trim()) });
    else blocks.push({ type: "p", text: text.replace(/\n/g, " ") });
  }

  const words = body.split(/\s+/).length;
  return {
    slug,
    title: meta.title ?? slug,
    description: meta.description ?? "",
    category: meta.category ?? "Home Inspection Tips",
    date: meta.date ?? "",
    author: meta.author ?? "Andy Waldner",
    minutes: Math.max(2, Math.round(words / 220)),
    blocks,
  };
}

export function getPosts(): Post[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parse(f.replace(/\.md$/, ""), fs.readFileSync(path.join(DIR, f), "utf8")))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string) {
  return getPosts().find((p) => p.slug === slug);
}

export function formatDate(iso: string) {
  if (!iso) return "";
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
