import { Link } from 'react-router-dom'
import PortalLayout, { type PortalKey } from './PortalLayout'

type Module = { id: string; title: string; description: string; status: string }

type PortalConfig = {
  eyebrow: string
  title: string
  description: string
  modules: Module[]
}

const portals: Record<PortalKey, PortalConfig> = {
  customer: {
    eyebrow: 'YOUR VYBE',
    title: 'Your next experience starts here.',
    description: 'Discover something worth looking forward to, then keep every plan in one place.',
    modules: [
      { id: 'discover', title: 'Discover experiences', description: 'Browse movies, sports, events, flights, dining and attractions.', status: 'COMING IN THE NEXT MILESTONE' },
      { id: 'bookings', title: 'My bookings', description: 'Your upcoming plans and booking history, together.', status: 'BOOKING FLOW PLANNED' },
      { id: 'saved', title: 'Saved experiences', description: 'Keep the places and events you want to come back to.', status: 'SAVED ITEMS PLANNED' },
    ],
  },
  owner: {
    eyebrow: 'YOUR BUSINESS',
    title: 'Make your venue part of the experience.',
    description: 'A single workspace to manage your business presence, availability and customer experiences.',
    modules: [
      { id: 'listings', title: 'My listings', description: 'Create and maintain venues, events and experiences.', status: 'LISTING TOOLS PLANNED' },
      { id: 'inventory', title: 'Schedules & inventory', description: 'Manage availability, seating layouts and pricing.', status: 'INVENTORY TOOLS PLANNED' },
      { id: 'studio', title: '3D Studio', description: 'Prepare venue layouts and immersive previews.', status: '3D STUDIO PLANNED' },
    ],
  },
  admin: {
    eyebrow: 'PLATFORM OPERATIONS',
    title: 'A clearer view of the whole platform.',
    description: 'Tools for operating the marketplace, reviewing submissions and maintaining trust.',
    modules: [
      { id: 'approvals', title: 'Approvals & moderation', description: 'Review owner registrations, venues and published content.', status: 'REVIEW QUEUE PLANNED' },
      { id: 'marketplace', title: 'Marketplace overview', description: 'Monitor platform activity, categories and bookings.', status: 'OVERVIEW PLANNED' },
      { id: 'support', title: 'Trust & support', description: 'Coordinate disputes, reports and platform policies.', status: 'SUPPORT TOOLS PLANNED' },
    ],
  },
}

type Props = { portal: PortalKey | 'not-found' }

export default function PortalPage({ portal }: Props) {
  if (portal === 'not-found') {
    return <main className="portal-page"><div className="portal-topbar"><Link className="brand" to="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link><Link className="portal-back" to="/">Back to home ↗</Link></div><section className="portal-content"><span className="portal-eyebrow">404 / PAGE NOT FOUND</span><h1>This experience isn't on the map.</h1><p>The page may have moved, or the address may be incorrect.</p><Link className="portal-primary-link" to="/">Return to VYBE home ↗</Link></section></main>
  }

  const config = portals[portal]
  return (
    <PortalLayout portal={portal}>
      <section className="workspace-welcome" id="overview">
        <div><span className="portal-eyebrow">{config.eyebrow} / OVERVIEW</span><h1>{config.title}</h1><p className="portal-description">{config.description}</p></div>
        <div className="workspace-preview-note"><span className="portal-notice-dot" /><span><strong>Preview environment</strong><br />Authentication and live data are not connected yet. All information shown here is illustrative.</span></div>
      </section>
      <section className="workspace-stats" aria-label="Workspace summary">
        <article className="workspace-stat"><span>WORKSPACE STATUS</span><strong>Getting started</strong><small>Foundation preview</small></article>
        <article className="workspace-stat"><span>CONNECTED SERVICES</span><strong>0</strong><small>Integrations will be added later</small></article>
        <article className="workspace-stat"><span>UP NEXT</span><strong>{portal === 'customer' ? 'Discover' : portal === 'owner' ? 'Listings' : 'Approvals'}</strong><small>Next planned module</small></article>
      </section>
      <section className="workspace-section" aria-labelledby="modules-heading">
        <div className="workspace-section-heading"><div><span className="portal-eyebrow">YOUR WORKSPACE</span><h2 id="modules-heading">Explore your tools</h2></div><span className="workspace-section-count">0{config.modules.length} MODULES</span></div>
        <div className="portal-module-grid">
          {config.modules.map((module, index) => (
            <article className="portal-module" id={module.id} key={module.id}>
              <span className="portal-module-number">0{index + 1}</span><h2>{module.title}</h2><p>{module.description}</p><span className="portal-module-status">{module.status}</span>
            </article>
          ))}
        </div>
      </section>
    </PortalLayout>
  )
}
