'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Locale } from '@/lib/i18n'

const SearchDialog = dynamic(() => import('./SearchDialog'), { ssr: false })
const label = { en: 'Search', es: 'Buscar' } as const

/** `shortcut` belongs to one button per page, so that the keys open one dialog. */
export default function SearchButton({ locale, className, shortcut = false, onOpen, onClosed }: { locale: Locale; className?: string; shortcut?: boolean; onOpen?: () => void; onClosed?: () => void }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!shortcut) return
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setOpen(true) }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [shortcut])

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" aria-keyshortcuts={shortcut ? 'Meta+K Control+K' : undefined} onClick={() => { onOpen?.(); setOpen(true) }}>{label[locale]}</button>
      {/* Outside the menu, because a closed menu would hide its own dialog. */}
      {open && createPortal(<SearchDialog locale={locale} onClose={() => { setOpen(false); onClosed?.() }} />, document.body)}
    </>
  )
}
