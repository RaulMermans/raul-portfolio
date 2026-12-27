'use client'

import { useRouter } from 'next/navigation'
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import { type Locale, stripLocaleFromPath } from '@/lib/i18n'
import { buildSearchIndex, search } from './searchIndex'
import styles from './Search.module.css'

const copy = {
  en: { label: 'Search this site', placeholder: 'A project, a skill, a problem', empty: 'Nothing found. Try a broader word.', close: 'Close', results: (n: number) => `${n} results` },
  es: { label: 'Buscar en esta web', placeholder: 'Un proyecto, una capacidad, un problema', empty: 'Sin resultados. Prueba con una palabra más general.', close: 'Cerrar', results: (n: number) => `${n} resultados` },
} as const

/** Loaded only when someone opens it. A native dialog provides focus containment, Escape and focus return. */
export default function SearchDialog({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  const c = copy[locale]
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const index = useMemo(() => buildSearchIndex(locale), [locale])
  const results = search(index, query)

  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
  }, [])
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [active])

  const open = (href: string) => {
    dialog.current?.close()
    // Without waiting for the close event, so that the keys can open it again at once.
    onClose()
    const url = new URL(href, window.location.origin)
    if (url.hash && stripLocaleFromPath(url.pathname) === stripLocaleFromPath(window.location.pathname)) {
      // The explorer listens to the address, also when it is already there.
      if (window.location.hash === url.hash) window.dispatchEvent(new HashChangeEvent('hashchange'))
      else window.location.hash = url.hash
      return
    }
    router.push(href)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const move = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (move && results.length) { event.preventDefault(); setActive((active + move + results.length) % results.length) }
    if (event.key === 'Enter' && results[active]) { event.preventDefault(); open(results[active].href) }
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      data-theme="architecture"
      aria-label={c.label}
      onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close() }}
    >
      <div className={styles.frame}>
        <div className={styles.field}>
          <input
            type="search"
            role="combobox"
            aria-label={c.label}
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-${results[active].id}` : undefined}
            autoComplete="off"
            autoFocus
            placeholder={c.placeholder}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0) }}
            onKeyDown={onKeyDown}
          />
          <button type="button" onClick={() => dialog.current?.close()}>{c.close}</button>
        </div>
        <p className="visually-hidden" role="status">{results.length ? c.results(results.length) : c.empty}</p>
        {results.length
          ? (
            <ul ref={list} id="search-results" role="listbox" aria-label={c.label} className={styles.results}>
              {results.map((item, position) => (
                <li
                  key={item.id}
                  id={`search-${item.id}`}
                  role="option"
                  aria-selected={position === active}
                  onPointerMove={() => setActive(position)}
                  onClick={() => open(item.href)}
                >
                  <span className={styles.title}>{item.title}</span>
                  <span className={styles.group}>{item.group}</span>
                  {item.detail && <span className={styles.detail}>{item.detail}</span>}
                </li>
              ))}
            </ul>
          )
          : <p id="search-results" className={styles.empty}>{c.empty}</p>}
      </div>
    </dialog>
  )
}
