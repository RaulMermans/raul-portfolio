import type { Metadata } from 'next'
import HomePage, { homeMetadata } from '@/components/HomePage'
import { buildPageMetadata } from '@/lib/metadata'

export const metadata: Metadata = buildPageMetadata({
  title: homeMetadata.es.title,
  description: homeMetadata.es.description,
  path: '/',
  locale: 'es',
  keywords: ['ingeniero de IA aplicada', 'ingeniería de datos', 'automatización', 'fiabilidad de la IA', 'inteligencia de decisión'],
  absoluteTitle: true,
})


export default function Page() {
  return <HomePage locale="es" />
}
