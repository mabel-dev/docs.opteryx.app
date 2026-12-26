import fs from "fs";
import path from "path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContentDocsDir } from "@/app/lib/getContentDocsDir";
import { renderMarkdownToHtml } from "@/app/lib/renderMarkdown";
import { listMarkdownSlugs } from "@/app/lib/listMarkdownSlugs";
import { readMarkdownFile } from "@/app/lib/readMarkdownFile";
import BlogPostTOC from "@/app/blog/BlogPostTOC";
import CodeCopy from "@/app/components/CodeCopy";
import {
  frontmatterCanonical,
  markdownPageMetadata,
  socialImage,
  withCanonical,
} from "@/app/lib/pageMetadata";
import { SITE_URL } from "@/app/lib/site";
import { feedAlternates } from "@/app/blog/feedAlternates";
import { getAuthor } from "@/app/lib/authors";
import { getContentBlogDir } from "@/app/lib/getContentBlogDir";
import AuthorAvatar from "@/app/components/AuthorAvatar";

type Props = {
  params: {
    slug: string;
  };
};

// no revalidation; static
export const revalidate = false;

function normalizeSlug(slug: string | undefined): string {
  if (!slug || typeof slug !== "string" || slug.trim().length === 0) {
    return "";
  }
  return slug.replace(/\.md$/i, "");
}

function parseFrontmatter(source: string) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return { frontmatter: {}, body: source };
  const yaml = match[1];
  const body = source.slice(match[0].length);

  const fm: Record<string, any> = {};
  for (const line of yaml.split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) {
      val = val.slice(1, -1);
    }
    fm[key] = val;
  }

  return { frontmatter: fm, body };
}

// The frontmatter's `tags:` list. parseFrontmatter only reads `key: value` lines.
function readTags(source: string): string[] {
  const yaml = source.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  const list = yaml.match(/^tags:[ \t]*\n((?:[ \t]*-[ \t]+.*(?:\n|$))+)/m)?.[1] ?? "";
  return list
    .split("\n")
    .map((line) => line.replace(/^\s*-\s+/, "").trim())
    .filter(Boolean);
}

// The posts closest to `slug` by shared tags, each with the rarest tag they
// share. A tag counts for more the fewer posts carry it: most posts are tagged
// "performance", so sharing it says little, while sharing "iceberg" says a lot.
// Ties go to the newer post, and the newest posts fill any space left over.
function relatedPosts(
  posts: PostMeta[],
  slug: string,
  count: number,
): { post: PostMeta; tag?: string }[] {
  const uses = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) uses.set(tag, (uses.get(tag) ?? 0) + 1);
  }
  const weight = (tag: string) => Math.log(posts.length / uses.get(tag)!);
  const own = new Set(posts.find((p) => p.slug === slug)?.tags);

  // `posts` is newest first and the sort is stable, which settles ties.
  return posts
    .filter((post) => post.slug !== slug)
    .map((post) => {
      const shared = post.tags
        .filter((tag) => own.has(tag))
        .sort((a, b) => weight(b) - weight(a));
      const score = shared.reduce((sum, tag) => sum + weight(tag), 0);
      return { post, tag: shared[0] as string | undefined, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}

function readBlogPosts(blogDir: string): PostMeta[] {
  if (!fs.existsSync(blogDir)) return [];

  const posts: PostMeta[] = [];
  const files = fs.readdirSync(blogDir).filter((f) => {
    const lower = f.toLowerCase();
    return (
      (lower.endsWith(".md") || lower.endsWith(".mdx")) &&
      lower !== "index.md" &&
      lower !== "index.mdx"
    );
  });

  for (const file of files) {
    const slug = file.replace(/\.(md|mdx)$/i, "");
    const fullPath = path.join(blogDir, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { frontmatter } = parseFrontmatter(raw);
    const title =
      (frontmatter.title as string) ||
      slug.replace(/\d{4}-\d{2}-\d{2}-/, "").replace(/-/g, " ");
    const description = frontmatter.description as string | undefined;
    const date = frontmatter.date as string | undefined;
    const image = frontmatter.image as string | undefined;

    posts.push({ slug, title, description, date, image, tags: readTags(raw) });
  }

  posts.sort((a, b) => {
    if (a.date && b.date) return b.date.localeCompare(a.date);
    if (a.date) return -1;
    if (b.date) return 1;
    return a.title.localeCompare(b.title);
  });

  return posts;
}

// Minutes to read the post's prose at 230 words a minute. Code blocks, HTML
// tags and link targets are left out: readers skim code rather than read it.
function readingMinutes(markdown: string): number {
  const prose = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\]\([^)]*\)/g, "] ")
    .replace(/[#>*_`|\-\[\]]/g, " ");
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 230));
}

type PostMeta = {
  slug: string;
  title: string;
  description?: string;
  date?: string;
  image?: string;
  tags: string[];
};

export function generateStaticParams() {
  // only include files under content/blog
  const blogDir = getContentBlogDir();
  return listMarkdownSlugs(blogDir)
    .filter((slug) => Array.isArray(slug) && slug.length > 0)
    .filter((slug) => !(slug.length === 1 && slug[0] === "index"))
    .map((slug) => ({ slug: slug.join("/") }));
}

// The post's title and description become its <title> and meta description. An
// optional `search_title:` replaces the title in the <title> tag only; the
// headline, index card, feed and social card keep `title`.
// A post can also name another URL as the copy that should own its search
// ranking, via a `canonical:` frontmatter key. This exists because the rugo
// log-analytics benchmark is published on both this site and rugo.dev; without
// a canonical the two copies compete and a search engine picks between them
// arbitrarily. Posts without the key are their own canonical.
export async function generateMetadata({ params }: Props) {
  const resolvedParams = await Promise.resolve(params);
  const normalizedSlug = normalizeSlug(resolvedParams?.slug);
  if (!normalizedSlug) return {};

  const mdPath = path.join(getContentBlogDir(), normalizedSlug + ".md");
  if (!fs.existsSync(mdPath)) return {};

  const canonical = frontmatterCanonical(mdPath);
  const { frontmatter } = parseFrontmatter(fs.readFileSync(mdPath, "utf8"));
  return withCanonical(
    {
      ...markdownPageMetadata(mdPath),
      openGraph: {
        type: "article",
        title: frontmatter.title,
        publishedTime: frontmatter.date,
        images: [socialImage(frontmatter.image, frontmatter.title)],
      },
      alternates: { ...feedAlternates, ...(canonical && { canonical }) },
    },
    `/blog/${normalizedSlug}`,
  );
}

export default async function Page({ params }: Props) {
  const resolvedParams = await Promise.resolve(params);
  if (
    !resolvedParams ||
    !resolvedParams.slug ||
    typeof resolvedParams.slug !== "string"
  ) {
    return notFound();
  }
  const normalizedSlug = normalizeSlug(resolvedParams.slug);
  if (!normalizedSlug) {
    return notFound();
  }

  const blogDir = getContentBlogDir();
  const mdPath = path.join(blogDir, normalizedSlug + ".md");
  const source = readMarkdownFile(mdPath);
  if (!source) {
    return notFound();
  }

  // readMarkdownFile has already stripped the frontmatter, so parse the raw file
  // for the metadata and use `source` as the body.
  const { frontmatter } = parseFrontmatter(fs.readFileSync(mdPath, "utf8"));
  const postDate = frontmatter.date as string | undefined;
  const author = getAuthor(frontmatter.author as string | undefined);
  const authorRole = (frontmatter.role as string | undefined) || "Maintainer";
  const minutes = readingMinutes(source);
  const html = await renderMarkdownToHtml(source, {
    addHeadingIds: true,
    transformCallouts: true,
    transformTldr: true,
  });

  const related = relatedPosts(readBlogPosts(blogDir), normalizedSlug, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: frontmatter.title,
    description: frontmatter.description,
    datePublished: postDate,
    image: socialImage(frontmatter.image, frontmatter.title).url,
    url: frontmatterCanonical(mdPath) ?? `${SITE_URL}/blog/${normalizedSlug}`,
    author: {
      "@type": "Person",
      name: author.name,
      ...(author.github && { url: `https://github.com/${author.github}` }),
    },
    publisher: {
      "@type": "Organization",
      name: "Opteryx",
      url: "https://opteryx.app",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <div className="post-shell">
        {/* Left meta rail */}
        <aside className="post-meta-rail">
          <Link href="/blog" className="back-link">
            ← All posts
          </Link>
          <div className="meta-block">
            <div className="label">Author</div>
            <div className="meta-author">
              <AuthorAvatar author={author} />
              <div className="who">
                <div className="name">{author.name}</div>
                <div className="role">{authorRole}</div>
              </div>
            </div>
          </div>
          {postDate && (
            <div className="meta-block">
              <div className="label">Published</div>
              <div className="value">{postDate}</div>
            </div>
          )}
          <div className="meta-block">
            <div className="label">Reading time</div>
            <div className="value">{minutes} min read</div>
          </div>
        </aside>

        {/* Post body */}
        <article className="post-body">
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          <CodeCopy />
          <div className="post-footer">
            <p className="post-disclaimer">
              {`This post was accurate at the time of publication${
                postDate ? ` (${postDate})` : ""
              }. Later releases may have changed the behaviour described here.`}
            </p>
            <div className="post-author-card">
              <AuthorAvatar author={author} />
              <div className="who">
                <div className="name">{author.name}</div>
                <div className="role">{authorRole}</div>
                {author.bio && <p className="bio">{author.bio}</p>}
                {author.github && (
                  <div className="links">
                    <a
                      href={`https://github.com/${author.github}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 16 16"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                      </svg>
                      github.com/{author.github}
                    </a>
                  </div>
                )}
              </div>
            </div>
            {related.length > 0 && (
              <div className="related">
                <h4>Related posts</h4>
                <div className="related-grid">
                  {related.map(({ post, tag }) => (
                    <Link
                      key={post.slug}
                      href={`/blog/${post.slug}`}
                      className="related-card"
                    >
                      <div className="stamp">
                        <span className="tag-mini">{tag ?? "latest"}</span>
                        {post.date && <span>{post.date}</span>}
                      </div>
                      <h5>{post.title}</h5>
                      {post.description && (
                        <p className="ex">{post.description}</p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
          <aside className="post-cta" aria-label="Try Opteryx">
            <div className="lbl">Try it · free, no card</div>
            <h2>You&rsquo;re seconds away from your first query.</h2>
            <p>
              Sign in to opteryx.app with Google, Microsoft or GitHub and Studio
              opens with a query ready to run. Prefer your own machine?{" "}
              <code>pip install opteryx-core</code> and query from Python.
            </p>
            <div className="actions">
              {/* from=blog: opteryx.app's attribution.js records where the visit came from. */}
              <a href="https://opteryx.app/studio/?q=C3b1cXUOUXD2D_UL0dDSVHAL8vdVUCnIScxLLSm2BgA&from=blog" className="cta-primary">
                Run your first query &rarr;
              </a>
              <Link href="/docs/getting-started/first-query" className="cta-secondary">
                Open the quickstart
              </Link>
            </div>
          </aside>
        </article>

        {/* Right TOC — client component */}
        <BlogPostTOC />
      </div>
    </>
  );
}
