import { Link, Navigate, useParams } from 'react-router-dom'
import PortalLayout, { type PortalKey } from './PortalLayout'

type SectionInfo = { title: string; description: string; status: string; next: string }

const sections: Record<PortalKey, Record<string, SectionInfo>> = {
  customer: {
    bookings: { title: 'Your bookings, all in one place.', description: 'Upcoming plans and booking history will appear here once the booking flow is connected.', status: 'BOOKING FLOW NOT CONNECTED', next: 'Your tickets and booking history will be organized here.' },
    saved: { title: 'Keep the experiences you love.', description: 'Save interesting movies, matches, events and places to revisit them later.', status: 'SAVED EXPERIENCES PLANNED', next: 'Saved items will appear here when favourites are enabled.' },
  },
  owner: {
    listings: { title: 'Manage your experiences.', description: 'Create and maintain venues, events and experiences from one business workspace.', status: 'LISTING TOOLS PLANNED', next: 'Your verified listings and their publishing status will appear here.' },
    inventory: { title: 'Plan availability and pricing.', description: 'Manage schedules, seat maps, capacity, inventory and pricing for your listings.', status: 'INVENTORY TOOLS PLANNED', next: 'Schedules and available inventory will be managed here.' },
    studio: { title: 'Build an immersive venue preview.', description: 'Prepare venue layouts, seating zones and 3D previews for your customers.', status: '3D STUDIO PLANNED', next: 'The 3D layout editor and asset uploader will be introduced in a later milestone.' },
  },
  admin: {
    approvals: { title: 'Review submissions with confidence.', description: 'Review owner registrations, venues, events and media before they go live.', status: 'REVIEW QUEUE PLANNED', next: 'Pending and completed approval requests will appear here.' },
    marketplace: { title: 'Understand marketplace activity.', description: 'Monitor categories, listings, bookings and platform-level activity.', status: 'MARKETPLACE TOOLS PLANNED', next: 'Platform metrics and marketplace management tools will appear here.' },
    support: { title: 'Keep the marketplace trustworthy.', description: 'Coordinate reports, disputes, customer support and platform policies.', status: 'TRUST & SUPPORT PLANNED', next: 'Support cases and moderation tools will be introduced later.' },
  },
}

export default function PortalSectionPage() {
  const { portal, section } = useParams<{ portal: PortalKey; section: string }>()
  if (!portal || !section || !(portal in sections) || !(section in sections[portal])) return <Navigate to="/" replace />
  const info = sections[portal][section]
  return (
    <PortalLayout portal={portal}>
      <section className="workspace-welcome">
        <div><span className="portal-eyebrow">{portal.toUpperCase()} / {section.toUpperCase()}</span><h1>{info.title}</h1><p className="portal-description">{info.description}</p></div>
        <div className="workspace-preview-note"><span className="portal-notice-dot" /><span><strong>Preview environment</strong><br />This module is a navigation-ready placeholder. Live data and actions are not connected yet.</span></div>
      </section>
      <section className="portal-module-page-card">
        <span className="portal-module-number">VYBE / MODULE</span>
        <h2>{info.status}</h2>
        <p>{info.next}</p>
        <Link className="portal-primary-link" to={portal === 'customer' ? '/customer/discover' : `/${portal}`}>{portal === 'customer' ? 'Explore experiences' : 'Back to overview'} ↗</Link>
      </section>
    </PortalLayout>
  )
}
