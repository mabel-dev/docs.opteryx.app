import path from 'path'
import type { MetadataRoute } from 'next'
import { getContentBlogDir } from '@/app/lib/getContentBlogDir'
import { learnPaths } from '@/app/lib/learnPaths'
import { frontmatterCanonical } from '@/app/lib/pageMetadata'
import { SITE_URL } from '@/app/lib/site'
import { generateStaticParams as docsParams } from '@/app/docs/[...slug]/page'
import { generateStaticParams as referenceParams } from '@/app/docs/reference/[...slug]/page'
import { generateStaticParams as blogParams } from '@/app/blog/[slug]/page'

// Required for `output: 'export'`: the file is written at build time.
export const dynamic = 'force-static'

// Built from the same lists the routes use to generate their pages, so a page
// that exists is in the sitemap and one that doesn't is not. The release notes
// are left out while they are placeholders.
export default function sitemap(): MetadataRoute.Sitemap {
  const blogDir = getContentBlogDir()
  const paths = [
    '/',
    '/docs',
    '/learn',
    '/blog',
    '/status',
    ...learnPaths.map((p) => `/learn/${p.slug}`),
    ...docsParams().map(({ slug }) => `/docs/${slug.join('/')}`),
    ...referenceParams().map(({ slug }) => `/docs/reference/${slug.join('/')}`),
    ...blogParams()
      // A post that names another URL as its canonical isn't ours to submit.
      .filter(({ slug }) => !frontmatterCanonical(path.join(blogDir, `${slug}.md`)))
      .map(({ slug }) => `/blog/${slug}`),
  ]

  return [...new Set(paths)].map((p) => ({ url: `${SITE_URL}${p}` }))
}
