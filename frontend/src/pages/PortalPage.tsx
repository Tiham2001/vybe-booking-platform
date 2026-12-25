import { Link } from 'react-router-dom'

type PortalKey = 'customer' | 'owner' | 'admin' | 'not-found'

type PortalConfig = {
  eyebrow: string
  title: string
  description: string
  modules: { title: string; description: string }[]
}

const portals: Record<Exclude<PortalKey, 'not-found'>, PortalConfig> = {
  customer: {
    eyebrow: 'CUSTOMER PORTAL',
    title: 'Your next experience starts here.',
    description: 'A home for discovering experiences, exploring venues and keeping every booking together.',
    modules: [
      { title: 'Discover experiences', description: 'Browse movies, sports, events, flights, dining and attractions.' },
      { title: 'Your bookings', description: 'A single place for upcoming plans and booking history.' },
      { title: 'Saved experiences', description: 'Keep the places and events you want to come back to.' },
    ],
  },
  owner: {
    eyebrow: 'BUSINESS OWNER PORTAL',
    title: 'Make your venue part of the experience.',
    description: 'Manage your business presence, inventory and customer experiences from one workspace.',
    modules: [
      { title: 'Business listings', description: 'Create and maintain venues, events and experiences.' },
      { title: 'Schedules & inventory', description: 'Plan availability, seating and pricing.' },
      { title: '3D Studio', description: 'Prepare venue layouts and immersive previews.' },
    ],
  },
  admin: {
    eyebrow: 'PLATFORM ADMINISTRATION',
    title: 'A clearer view of the whole platform.',
    description: 'Tools for operating the marketplace, reviewing submissions and maintaining trust.',
    modules: [
      { title: 'Approvals & moderation', description: 'Review owner registrations, venues and published content.' },
      { title: 'Marketplace overview', description: 'Monitor platform activity, categories and bookings.' },
      { title: 'Trust & support', description: 'Coordinate disputes, reports and platform policies.' },
    ],
  },
}

type Props = { portal: PortalKey }

export default function PortalPage({ portal }: Props) {
  if (portal === 'not-found') {
    return (
      <main className="portal-page">
        <div className="portal-topbar"><Link className="brand" to="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link><Link className="portal-back" to="/">Back to home ↗</Link></div>
        <section className="portal-content"><span className="portal-eyebrow">404 / PAGE NOT FOUND</span><h1>This experience isn't on the map.</h1><p>The page may have moved, or the address may be incorrect.</p><Link className="portal-primary-link" to="/">Return to VYBE home ↗</Link></section>
      </main>
    )
  }

  const config = portals[portal]
  return (
    <main className="portal-page">
      <header className="portal-topbar">
        <Link className="brand" to="/"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></Link>
        <nav className="portal-nav" aria-label="Portal navigation"><Link to="/">Discover</Link><span>{config.eyebrow}</span></nav>
        <Link className="portal-back" to="/">← Main website</Link>
      </header>
      <section className="portal-content">
        <span className="portal-eyebrow">{config.eyebrow} / FOUNDATION</span>
        <h1>{config.title}</h1>
        <p className="portal-description">{config.description}</p>
        <div className="portal-notice"><span className="portal-notice-dot" /><span><strong>Foundation preview</strong> — this portal is being built. Authentication and live data are not connected yet.</span></div>
        <div className="portal-module-grid">
          {config.modules.map((module, index) => (
            <article className="portal-module" key={module.title}>
              <span className="portal-module-number">0{index + 1}</span>
              <h2>{module.title}</h2>
              <p>{module.description}</p>
              <span className="portal-module-status">PLANNED MODULE</span>
            </article>
          ))}
        </div>
      </section>
      <footer className="portal-footer"><span>VYBE · Discover. Explore. Experience. Book.</span><Link to="/">Back to homepage ↗</Link></footer>
    </main>
  )
}
