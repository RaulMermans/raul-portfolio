import type { Metadata } from 'next'
import HomePage, { homeMetadata } from '@/components/HomePage'
import { buildPageMetadata } from '@/lib/metadata'

export const metadata: Metadata = buildPageMetadata({
  title: homeMetadata.en.title,
  description: homeMetadata.en.description,
  path: '/',
  locale: 'en',
  keywords: ['applied AI engineer', 'data engineering', 'workflow automation', 'AI reliability', 'decision intelligence'],
  absoluteTitle: true,
})

export default function EnglishHomePage() {
  return <HomePage locale="en" />
}
