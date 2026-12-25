import { Link, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'

export type PortalKey = 'customer' | 'owner' | 'admin'

type NavItem = { label: string; target: string; icon: string }

const navigation: Record<PortalKey, NavItem[]> = {
  customer: [
    { label: 'Overview', target: 'overview', icon: '⌂' },
    { label: 'Discover', target: 'discover', icon: '⌕' },
    { label: 'My bookings', target: 'bookings', icon: '▤' },
    { label: 'Saved', target: 'saved', icon: '♡' },
  ],
  owner: [
    { label: 'Overview', target: 'overview', icon: '⌂' },
    { label: 'My listings', target: 'listings', icon: '▦' },
    { label: 'Schedules & inventory', target: 'inventory', icon: '▤' },
    { label: '3D Studio', target: 'studio', icon: '◇' },
  ],
  admin: [
    { label: 'Overview', target: 'overview', icon: '⌂' },
    { label: 'Approvals', target: 'approvals', icon: '✓' },
    { label: 'Marketplace', target: 'marketplace', icon: '▦' },
    { label: 'Trust & support', target: 'support', icon: '◈' },
  ],
}

const labels: Record<PortalKey, string> = {
  customer: 'CUSTOMER SPACE',
  owner: 'BUSINESS WORKSPACE',
  admin: 'PLATFORM CONTROL',
}

type Props = { portal: PortalKey; children: ReactNode }

export default function PortalLayout({ portal, children }: Props) {
  const { pathname } = useLocation()

  const customerPath = (target: string) => {
    if (target === 'overview') return '/customer'
    if (target === 'discover') return '/customer/discover'
    return `/customer#${target}`
  }

  const isActive = (target: string, index: number) => {
    if (portal === 'customer') {
      if (target === 'overview') return pathname === '/customer'
      if (target === 'discover') return pathname === '/customer/discover'
      return false
    }
    return index === 0
  }

  return (
    <div className="workspace-shell">
      <aside className="workspace-sidebar">
        <Link className="workspace-brand" to="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link>
        <div className="workspace-label">{labels[portal]}</div>
        <nav className="workspace-nav" aria-label={labels[portal]}>
          {navigation[portal].map((item, index) => (
            portal === 'customer' ? (
              <Link
                className={isActive(item.target, index) ? 'workspace-nav-link active' : 'workspace-nav-link'}
                to={customerPath(item.target)}
                key={item.target}
                aria-current={isActive(item.target, index) ? 'page' : undefined}
              >
                <span className="workspace-nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>
              </Link>
            ) : (
              <a className={isActive(item.target, index) ? 'workspace-nav-link active' : 'workspace-nav-link'} href={`#${item.target}`} key={item.target}>
                <span className="workspace-nav-icon" aria-hidden="true">{item.icon}</span><span>{item.label}</span>
              </a>
            )
          ))}
        </nav>
        <div className="workspace-sidebar-bottom">
          <div className="workspace-preview-tag"><span /> PREVIEW MODE</div>
          <Link className="workspace-home-link" to="/">↖ Back to VYBE</Link>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-header">
          <div><span className="workspace-header-kicker">{labels[portal]}</span><span className="workspace-header-title">Workspace</span></div>
          <div className="workspace-header-actions"><span className="workspace-demo-user">DEMO ACCOUNT</span><span className="workspace-avatar">V</span></div>
        </header>
        <div className="workspace-mobile-nav" aria-label="Workspace navigation">
          {navigation[portal].map((item, index) => portal === 'customer' ? (
            <Link className={isActive(item.target, index) ? 'mobile-discover-link active' : 'mobile-discover-link'} to={customerPath(item.target)} key={item.target} aria-current={isActive(item.target, index) ? 'page' : undefined}>
              {item.icon} <span>{item.label}</span>
            </Link>
          ) : (
            <a className={isActive(item.target, index) ? 'active' : ''} href={`#${item.target}`} key={item.target}>{item.icon} <span>{item.label}</span></a>
          ))}
        </div>
        <main className="workspace-content">{children}</main>
        <footer className="workspace-footer"><span>VYBE · Discover. Explore. Experience. Book.</span><span>Early access concept</span></footer>
      </div>
    </div>
  )
}
