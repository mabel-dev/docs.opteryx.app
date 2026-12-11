// /blog/feed.xml — RSS 2.0 feed of every blog post, with the full post in
// <content:encoded>, so readers and cross-posting services (dev.to's "Publish
// to DEV from RSS", Medium, Hashnode) get the whole article rather than a
// teaser.
//
// The body is rendered with plain GFM `marked`, not renderMarkdownToHtml: the
// site renderer wraps code in copy/Studio buttons, SVG icons and shiki spans,
// which importers turn into junk. Here a code fence is just
// <pre><code class="language-sql">, which dev.to converts back to a fenced
// block. Relative links and images are made absolute, because the HTML is
// read on another site.
//
// `output: 'export'` writes this to out/blog/feed.xml at build time.
import fs from "fs";
import path from "path";
import { Marked } from "marked";
import { getAuthor } from "@/app/lib/authors";

export const dynamic = "force-static";
export const revalidate = false;

const SITE = "https://docs.opteryx.app";
const FEED_URL = `${SITE}/blog/feed.xml`;

type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  tags: string[];
  body: string;
};

function getContentBlogDir(): string {
  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, "content", "blog"),
    path.join(cwd, "..", "content", "blog"),
  ];
  return candidates.find((p) => fs.existsSync(p)) ?? candidates[0];
}

// The frontmatter is flat `key: value` lines plus a `tags:` list of
// `  - tag` lines; nothing else is used.
function parsePost(raw: string): { fm: Record<string, string>; tags: string[]; body: string } {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return { fm: {}, tags: [], body: raw };
  const fm: Record<string, string> = {};
  const tags: string[] = [];
  let inTags = false;
  for (const line of match[1].split("\n")) {
    const item = line.match(/^\s+-\s+(.+)$/);
    if (item) {
      if (inTags) tags.push(item[1].trim().replace(/^["']|["']$/g, ""));
      continue;
    }
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
    inTags = key === "tags";
    fm[key] = val;
  }
  return { fm, tags, body: raw.slice(match[0].length) };
}

function readPosts(): Post[] {
  const dir = getContentBlogDir();
  if (!fs.existsSync(dir)) return [];
  const posts: Post[] = [];
  for (const file of fs.readdirSync(dir)) {
    if (!/\.md$/i.test(file) || /^index\.md$/i.test(file)) continue;
    const slug = file.replace(/\.md$/i, "");
    const { fm, tags, body } = parsePost(fs.readFileSync(path.join(dir, file), "utf8"));
    if (!fm.date) continue; // an undated post has no place in a dated feed
    posts.push({
      slug,
      title: fm.title || slug.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/-/g, " "),
      description: fm.description || "",
      date: fm.date,
      author: fm.author || "",
      tags,
      body,
    });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// CDATA can't contain its own terminator; split it across two sections.
function cdata(s: string): string {
  return `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

// Dates in frontmatter are YYYY-MM-DD; RSS wants RFC 822. Noon UTC keeps the
// day the same in every reader's time zone.
function rfc822(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? new Date(0).toUTCString() : d.toUTCString();
}

function absolutize(html: string, base: string): string {
  return html.replace(/\b(href|src)="([^"]*)"/g, (whole, attr, url) => {
    if (!url || /^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith("//")) return whole;
    try {
      return `${attr}="${new URL(url, base).toString()}"`;
    } catch {
      return whole;
    }
  });
}

async function renderBody(post: Post, url: string): Promise<string> {
  // The post's own H1 repeats its title, which every reader already shows.
  const body = post.body.replace(/^\s*#\s+.*\n/, "");
  const html = String(await new Marked({ gfm: true, breaks: false, async: true }).parse(body));
  return absolutize(html, url);
}

export async function GET() {
  const posts = readPosts();
  const items = await Promise.all(
    posts.map(async (post) => {
      const url = `${SITE}/blog/${post.slug}`;
      const author = getAuthor(post.author || undefined);
      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${rfc822(post.date)}</pubDate>`,
        author?.name ? `      <dc:creator>${escapeXml(author.name)}</dc:creator>` : "",
        ...post.tags.map((t) => `      <category>${escapeXml(t)}</category>`),
        post.description ? `      <description>${escapeXml(post.description)}</description>` : "",
        `      <content:encoded>${cdata(await renderBody(post, url))}</content:encoded>`,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    }),
  );

  // lastBuildDate follows the newest post, not the clock, so a rebuild with
  // no new post produces an identical feed.
  const lastBuild = posts.length ? rfc822(posts[0].date) : new Date(0).toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Opteryx Engineering Blog</title>
    <link>${SITE}/blog</link>
    <description>Engineering posts from the Opteryx team: query engine internals, benchmarks, file formats and the hosted service.</description>
    <language>en</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
