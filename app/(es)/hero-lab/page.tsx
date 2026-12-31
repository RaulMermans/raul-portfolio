import type { Metadata } from 'next'
import HeroLabStudio from '@/components/hero-lab/HeroLabStudio'

export const metadata: Metadata = {
  title: 'Signature Hero Lab — 4 Competing Concepts | Raúl Mermans',
  description: 'Isolated preview environment comparing four interactive Signature Hero prototypes.',
  robots: { index: false, follow: false },
}

export default function HeroLabPage() {
  return <HeroLabStudio />
}
