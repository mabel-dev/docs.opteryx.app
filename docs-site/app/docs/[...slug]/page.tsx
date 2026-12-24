import path from 'path'
import { notFound } from 'next/navigation'
import DocRenderer from '@/app/components/DocRenderer'
import { getContentDocsDir } from '@/app/lib/getContentDocsDir'
import { listMarkdownSlugs } from '@/app/lib/listMarkdownSlugs'
import { readMarkdownFile } from '@/app/lib/readMarkdownFile'
import { markdownPageMetadata, withCanonical } from '@/app/lib/pageMetadata'

type Props = {
  params: {
    slug: string[]
  }
}

// Ensure this route is statically generated with no revalidation
export const revalidate = false

function normalizeSlug(slug: string[] | undefined): string[] {
  if (!slug || !Array.isArray(slug) || slug.length === 0) {
    return []
  }

  const normalized = [...slug]
  const lastIndex = normalized.length - 1
  normalized[lastIndex] = normalized[lastIndex].replace(/\.md$/i, '')
  return normalized
}

export function generateStaticParams() {
  const contentDir = getContentDocsDir()

  return listMarkdownSlugs(contentDir)
    .filter((slug) => Array.isArray(slug) && slug.length > 0)
    .filter((slug) => !(slug.length === 1 && slug[0] === 'index'))
    .filter((slug) => !(slug[0] === 'reference' && slug.length > 1))
    .map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props) {
  const resolvedParams = await Promise.resolve(params)
  const normalizedSlug = normalizeSlug(resolvedParams?.slug)
  if (normalizedSlug.length === 0) return {}

  return withCanonical(
    markdownPageMetadata(path.join(getContentDocsDir(), ...normalizedSlug) + '.md'),
    `/docs/${normalizedSlug.join('/')}`
  )
}

export default async function Page({ params }: Props) {
  // In Next.js 16, params might be a Promise
  const resolvedParams = await Promise.resolve(params)
  
  if (!resolvedParams || !resolvedParams.slug || !Array.isArray(resolvedParams.slug)) {
    return notFound()
  }

  const normalizedSlug = normalizeSlug(resolvedParams.slug)
  if (normalizedSlug.length === 0) {
    return notFound()
  }

  const mdPath = path.join(getContentDocsDir(), ...normalizedSlug) + '.md'
  const source = readMarkdownFile(mdPath)

  if (!source) {
    return notFound()
  }

  return <DocRenderer source={source} sourcePath={mdPath} />
}
