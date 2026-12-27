import type { Metadata } from 'next'
import CvPage from '@/components/cv/CvPage'
import { buildPageMetadata } from '@/lib/metadata'

export const metadata: Metadata = buildPageMetadata({
  title: 'CV',
  description: 'Curriculum vitae of Raúl Mermans, Applied AI Engineer: capabilities, selected systems, experience, education and technology.',
  path: '/cv',
  locale: 'en',
  type: 'profile',
})

export default function CvEnglishPage() {
  return <CvPage locale="en" />
}
