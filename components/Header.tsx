'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getSiteCopy } from '@/data/site-copy'
import { getProjectExperience } from '@/data/portfolio-experience'
import { type Locale, localizePath, stripLocaleFromPath, switchLocalePath } from '@/lib/i18n'
import BackLink from './BackLink'
import SearchButton from './search/SearchButton'
import styles from './Header.module.css'

interface HeaderProps {
  locale?: Locale
}

function getBackPath(path: string) {
  const [section, slug] = path.replace(/^\/en(?=\/|$)/, '').split('/').filter(Boolean)
  if (!section) return null
  if (section === 'photography') return slug ? '/photography' : '/creative'
  if (section === 'visuals') return '/creative'
  if (section === 'case-studies') {
    if (!slug) return '/technical'
    return getProjectExperience(slug)?.caseStudyCategory === 'creative-work' ? '/creative' : '/technical'
  }
  if (section === 'apps') return slug ? '/apps' : '/technical'
  if (section === 'services') return '/'
  return '/'
}

export default function Header({ locale = 'en' }: HeaderProps) {
  const pathname = usePathname()
  const menu = useRef<HTMLDivElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const copy = getSiteCopy(locale).header
  const activePath = pathname || localizePath('/', locale)
  const currentRoute = stripLocaleFromPath(activePath)
  const backPath = getBackPath(activePath)
  const isHome = currentRoute === '/'
  const [scrolledPastHero, setScrolledPastHero] = useState(false)

  useEffect(() => {
    if (!isHome) return
    const update = () => {
      setScrolledPastHero(window.scrollY >= window.innerHeight * 0.72)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [isHome])

  const overDarkHero = isHome && !scrolledPastHero

  const links = copy.nav.map(({ label, href }) => (
    <li key={href}>
      <Link
        href={localizePath(href, locale)}
        aria-current={currentRoute === href ? 'page' : undefined}
        onClick={() => menu.current?.hidePopover?.()}
      >{label}</Link>
    </li>
  ))

  const languages = (
    <div className={styles.languageToggle} role="group" aria-label={copy.toggleLabel}>
      {(['en', 'es'] as const).map((code) => (
        <Link
          key={code}
          href={switchLocalePath(activePath, code)}
          className={locale === code ? styles.languageToggleActive : undefined}
          aria-current={locale === code ? 'page' : undefined}
        >{copy.languageShort[code]}</Link>
      ))}
    </div>
  )

  return (
    <header
      data-testid="site-header"
      data-theme="architecture"
      className={styles.headerBar}
      data-hidden="false"
      data-over-dark={overDarkHero ? 'true' : 'false'}
      data-fade-in={isHome ? 'true' : 'false'}
    >
      <div className={styles.origin}>
        <Link href={localizePath('/', locale)} className={styles.logo} aria-label={copy.logoLabel}>Raúl Mermans</Link>
        {backPath && <BackLink href={backPath} locale={locale} />}
      </div>

      <nav className={styles.nav} aria-label={copy.navLabel}><ul>{links}</ul></nav>

      <div className={styles.utilities}>
        <Link href={localizePath('/cv', locale)} className={styles.compactCv}>CV</Link>
        <SearchButton locale={locale} className={styles.searchButton} shortcut />
        {languages}
        <button ref={menuButton} type="button" className={styles.menuButton} popoverTarget="site-menu">{copy.menuLabel}</button>
      </div>

      {/* A native popover: light dismiss, Escape and focus return come from the platform. */}
      <div id="site-menu" ref={menu} popover="auto" className={styles.menu} data-theme="architecture">
        <nav aria-label={copy.menuNavLabel}><ul>{links}</ul></nav>
        <SearchButton locale={locale} className={styles.menuSearch} onOpen={() => menu.current?.hidePopover?.()} onClosed={() => menuButton.current?.focus()} />
        {languages}
        <button type="button" className={styles.menuButton} popoverTarget="site-menu" popoverTargetAction="hide">{copy.closeMenu}</button>
      </div>
    </header>
  )
}
