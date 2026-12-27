import type { Metadata } from 'next'
import CvPage from '@/components/cv/CvPage'
import { buildPageMetadata } from '@/lib/metadata'

export const metadata: Metadata = buildPageMetadata({
  title: 'CV',
  description: 'Currículum de Raúl Mermans, ingeniero de IA aplicada: capacidades, sistemas seleccionados, experiencia, formación y tecnología.',
  path: '/cv',
  locale: 'es',
  type: 'profile',
})

export default function CvSpanishPage() {
  return <CvPage locale="es" />
}
