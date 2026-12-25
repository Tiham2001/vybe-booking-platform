import { Link } from 'react-router-dom'
import PortalLayout from './PortalLayout'
import { getOwnerListings } from '../data/owner'

export default function OwnerDashboardPage() {
  const listings = getOwnerListings()
  const published = listings.filter((item) => item.status === 'Published').length
  const drafts = listings.filter((item) => item.status === 'Draft').length
  const pending = listings.filter((item) => item.status === 'Under review').length

  return (
    <PortalLayout portal="owner">
      <section className="workspace-welcome">
        <div><span className="portal-eyebrow">YOUR BUSINESS / OVERVIEW</span><h1>Your venue deserves<br /><span className="owner-heading-accent">the spotlight.</span></h1><p className="portal-description">Manage your VYBE presence, prepare your spaces and shape the experience customers see before they arrive.</p></div>
        <div className="workspace-preview-note"><span className="portal-notice-dot" /><span><strong>Owner preview workspace</strong><br />Demo listings and settings are stored in this browser only. No public listing is created.</span></div>
      </section>
      <section className="workspace-stats owner-stats">
        <article className="workspace-stat"><span>TOTAL LISTINGS</span><strong>{listings.length}</strong><small>Across your demo workspace</small></article>
        <article className="workspace-stat"><span>PUBLISHED</span><strong>{published}</strong><small>Demo listing status</small></article>
        <article className="workspace-stat"><span>NEEDS ATTENTION</span><strong>{drafts + pending}</strong><small>{drafts} drafts · {pending} under review</small></article>
      </section>
      <section className="owner-quick-grid">
        <Link to="/owner/listings" className="owner-quick-card"><span className="owner-quick-icon">▦</span><span className="portal-eyebrow">01 / LISTINGS</span><h2>Manage your spaces</h2><p>Create listings, update venue details and track their demo publishing status.</p><span className="owner-quick-action">Open listings ↗</span></Link>
        <Link to="/owner/studio" className="owner-quick-card owner-quick-studio"><span className="owner-quick-icon">◇</span><span className="portal-eyebrow">02 / VYBE STUDIO</span><h2>Shape the venue layout</h2><p>Configure seating zones, rows and capacity for a future immersive preview.</p><span className="owner-quick-action">Open 3D Studio ↗</span></Link>
        <Link to="/owner/inventory" className="owner-quick-card"><span className="owner-quick-icon">◷</span><span className="portal-eyebrow">03 / INVENTORY</span><h2>Plan availability</h2><p>Schedules, live capacity and pricing controls are planned for a later milestone.</p><span className="owner-quick-action">View inventory ↗</span></Link>
      </section>
      <section className="owner-recent-section">
        <div className="workspace-section-heading"><div><span className="portal-eyebrow">WORKSPACE ACTIVITY</span><h2>Recently updated listings</h2></div><Link to="/owner/listings" className="owner-inline-link">View all ↗</Link></div>
        <div className="owner-recent-list">{listings.slice(0, 3).map((item) => <div className="owner-recent-row" key={item.id}><div><strong>{item.name}</strong><span>{item.category} · {item.location}</span></div><span className={`owner-status owner-status-${item.status.toLowerCase().replaceAll(' ', '-')}`}>{item.status}</span></div>)}</div>
      </section>
    </PortalLayout>
  )
}
