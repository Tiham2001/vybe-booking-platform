import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PortalLayout from './PortalLayout'
import { experiences } from '../data/experiences'

const sessions: Record<string, string[]> = {
  'movie-1': ['10:15 AM', '1:30 PM', '4:45 PM', '8:00 PM'],
  'movie-2': ['11:00 AM', '2:15 PM', '5:30 PM', '9:00 PM'],
  'sport-1': ['7:30 PM'],
}

const seatRows = ['A', 'B', 'C', 'D', 'E', 'F']
const seatColumns = Array.from({ length: 8 }, (_, index) => index + 1)
const unavailableSeats = new Set(['A3', 'A4', 'B6', 'C2', 'D7', 'E4', 'F1'])

export default function ExperienceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const experience = experiences.find((item) => item.id === id)
  const [selectedSession, setSelectedSession] = useState('')
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [showSeatMap, setShowSeatMap] = useState(false)
  const availableSessions = sessions[experience?.id ?? ''] ?? ['10:00 AM', '1:00 PM', '4:00 PM']

  const total = useMemo(() => selectedSeats.length * (experience?.priceFrom ?? 0), [selectedSeats, experience])

  if (!experience) {
    return <PortalLayout portal="customer"><div className="experience-not-found"><h1>Experience not found</h1><p>This listing may have been removed from the demo marketplace.</p><Link to="/customer/discover">Back to discovery</Link></div></PortalLayout>
  }

  const toggleSeat = (seat: string) => {
    if (unavailableSeats.has(seat)) return
    setSelectedSeats((current) => current.includes(seat) ? current.filter((item) => item !== seat) : [...current, seat])
  }

  return (
    <PortalLayout portal="customer">
      <div className="experience-detail-back"><Link to="/customer/discover">← Back to discovery</Link></div>
      <section className="experience-detail-hero">
        <div className={`experience-detail-art ${experience.accent}`}><span>{experience.category.toUpperCase()}</span><strong>{experience.experienceType === 'cinema' ? 'THE BIG SCREEN' : experience.experienceType === 'stadium' ? 'FEEL THE GAME' : 'YOUR NEXT EXPERIENCE'}</strong><small>{experience.mode}</small></div>
        <div className="experience-detail-copy"><span className="portal-eyebrow">{experience.category.toUpperCase()} / EXPERIENCE DETAILS</span><h1>{experience.title}</h1><p>{experience.description}</p><div className="experience-detail-facts"><span>⌖ {experience.location}</span><span>★ {experience.rating} demo rating</span><span>FROM ₹{experience.priceFrom.toLocaleString('en-IN')}</span></div></div>
      </section>

      <section className="experience-booking-panel">
        <div className="experience-panel-heading"><div><span className="portal-eyebrow">STEP 01 / PLAN YOUR VISIT</span><h2>Choose a session</h2><p>Select a session to continue. Availability is simulated for this preview.</p></div><span className="experience-venue">{experience.venueName}</span></div>
        <div className="experience-date-option"><span>AVAILABLE DATE</span><strong>{experience.dateLabel}</strong></div>
        <div className="experience-session-grid">{availableSessions.map((session) => <button type="button" key={session} className={selectedSession === session ? 'selected' : ''} onClick={() => { setSelectedSession(session); setShowSeatMap(false); setSelectedSeats([]) }}>{session}</button>)}</div>
        {experience.experienceType !== 'general' && <button type="button" className="experience-continue" disabled={!selectedSession} onClick={() => setShowSeatMap(true)}>Continue to seat selection <span>→</span></button>}
        {experience.experienceType === 'general' && <p className="experience-coming-soon">Detailed availability and booking for this category will be added in a later milestone.</p>}
      </section>

      {showSeatMap && experience.experienceType !== 'general' && <section className="experience-booking-panel seat-selection-panel">
        <div className="experience-panel-heading"><div><span className="portal-eyebrow">STEP 02 / PICK YOUR SPOT</span><h2>{experience.experienceType === 'cinema' ? 'Auditorium seat map' : 'Stadium seat preview'}</h2><p>This is a simplified 2D demo layout, not a verified venue map.</p></div><span className="experience-session-pill">{selectedSession}</span></div>
        <div className="seat-map-screen">{experience.experienceType === 'cinema' ? 'SCREEN' : 'FIELD / PITCH'}</div>
        <div className="seat-map-grid">{seatRows.map((row) => <div className="seat-map-row" key={row}><span>{row}</span>{seatColumns.map((column) => { const seat = `${row}${column}`; const unavailable = unavailableSeats.has(seat); const selected = selectedSeats.includes(seat); return <button type="button" key={seat} aria-label={`Seat ${seat}`} title={`Seat ${seat}${unavailable ? ' unavailable' : ''}`} disabled={unavailable} className={unavailable ? 'unavailable' : selected ? 'selected' : ''} onClick={() => toggleSeat(seat)}>{column}</button> })}</div>)}</div>
        <div className="seat-map-legend"><span><i className="available" />Available</span><span><i className="chosen" />Selected</span><span><i className="unavailable" />Unavailable</span></div>
        <div className="seat-selection-summary"><div><small>SELECTED SEATS</small><strong>{selectedSeats.length ? selectedSeats.sort().join(', ') : 'None selected'}</strong></div><div><small>DEMO TOTAL</small><strong>₹{total.toLocaleString('en-IN')}</strong></div></div>
        <p className="experience-coming-soon">Seat selection is local demo state only. Booking holds, live inventory, payments and confirmation are not connected yet.</p>
      </section>}
      <p className="discovery-demo-disclaimer">VYBE preview data · Listing details, dates, sessions, seat availability, ratings and prices are illustrative and are not live inventory.</p>
    </PortalLayout>
  )
}
