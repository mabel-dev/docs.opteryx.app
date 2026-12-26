import fs from 'fs'
import path from 'path'
import type { Metadata } from 'next'
import { SITE_URL } from '@/app/lib/site'

// The card shown when a page is shared and has no image of its own. Same file
// as opteryx.app's.
export const DEFAULT_SOCIAL_IMAGE = {
  url: `${SITE_URL}/images/og-image.png`,
  width: 1200,
  height: 630,
  alt: 'Opteryx: query your data, where it lives',
}

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/

function frontmatterValue(yaml: string, key: string): string | undefined {
  const match = yaml.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))
  if (!match) return undefined
  let value = match[1].trim()
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1)
  }
  return value || undefined
}

// The first `# ` heading outside a code fence, with inline markdown removed so
// the browser tab shows text rather than backticks and link syntax.
function firstHeading(body: string): string | undefined {
  let inFence = false
  for (const line of body.split('\n')) {
    if (/^(```|~~~)/.test(line.trim())) {
      inFence = !inFence
      continue
    }
    if (!inFence && line.startsWith('# ')) {
      const text = line
        .slice(2)
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[`*_]/g, '')
        .trim()
      return text || undefined
    }
  }
  return undefined
}

// A markdown page's <title> and meta description. `search_title` is written for
// the tab and search results only, so it wins; then the frontmatter `title`,
// which a blog post also shows on its index card and in the feed; a page with
// neither falls back to its H1. The layout's title template adds the site name, unless the
// title already carries it.
export function markdownPageMetadata(filePath: string): Metadata {
  let source: string
  try {
    source = fs.readFileSync(filePath, 'utf8')
  } catch {
    return {}
  }

  const match = source.match(FRONTMATTER)
  const yaml = match ? match[1] : ''
  const body = match ? source.slice(match[0].length) : source

  const title =
    frontmatterValue(yaml, 'search_title') ||
    frontmatterValue(yaml, 'title') ||
    firstHeading(body)
  const description = frontmatterValue(yaml, 'description')

  const metadata: Metadata = {}
  if (title) {
    metadata.title = /opteryx/i.test(title) ? { absolute: title } : title
  }
  if (description) {
    metadata.description = description
  }
  return metadata
}

// The `canonical:` frontmatter key: another URL that should own the page's
// search ranking.
export function frontmatterCanonical(filePath: string): string | undefined {
  const match = fs.readFileSync(filePath, 'utf8').match(FRONTMATTER)
  return match ? frontmatterValue(match[1], 'canonical') : undefined
}

// The image for a post's social card: its frontmatter `image` ("/blog/x.png",
// under public/), or the default when it has none, or one too small for a
// large card.
export function socialImage(image: string | undefined, alt: string) {
  if (!image?.endsWith('.png')) return DEFAULT_SOCIAL_IMAGE
  const file = path.join(process.cwd(), 'public', image)
  if (!fs.existsSync(file)) return DEFAULT_SOCIAL_IMAGE
  // A PNG's width and height are big-endian uint32s at bytes 16 and 20.
  const header = fs.readFileSync(file).subarray(0, 24)
  const width = header.readUInt32BE(16)
  const height = header.readUInt32BE(20)
  if (width < 600) return DEFAULT_SOCIAL_IMAGE
  return { url: `${SITE_URL}${image}`, width, height, alt }
}

// Adds the canonical URL and social card for a page served at `urlPath`
// ("/docs/guides/x"). Next fills the card's title and description from the
// page's own, and the Twitter tags from the Open Graph ones.
// Set per page, never in a layout: every page under the layout would inherit it
// and claim to be a copy of that one URL.
export function withCanonical(base: Metadata, urlPath: string): Metadata {
  const alternates = { canonical: `${SITE_URL}${urlPath}`, ...base.alternates }
  return {
    ...base,
    alternates,
    openGraph: {
      type: 'website',
      siteName: 'Opteryx',
      url: alternates.canonical as string,
      images: [DEFAULT_SOCIAL_IMAGE],
      ...base.openGraph,
    },
  }
}
