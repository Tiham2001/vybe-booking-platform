import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { saveBookingDraft } from '../data/booking'
import PortalLayout from './PortalLayout'
import { experiences } from '../data/experiences'

const sessions: Record<string, string[]> = {
  'movie-1': ['10:15 AM', '1:30 PM', '4:45 PM', '8:00 PM'],
  'movie-2': ['11:00 AM', '2:15 PM', '5:30 PM', '9:00 PM'],
  'sport-1': ['7:30 PM'],
  'event-1': ['6:00 PM', '7:00 PM'],
  'event-2': ['7:00 PM', '8:00 PM', '9:00 PM'],
  'attraction-1': ['10:00 AM', '12:00 PM', '2:00 PM', '4:00 PM'],
  'dining-1': ['7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'],
}

const seatRows = ['A', 'B', 'C', 'D', 'E', 'F']
const seatColumns = Array.from({ length: 8 }, (_, index) => index + 1)
const unavailableSeats = new Set(['A3', 'A4', 'B6', 'C2', 'D7', 'E4', 'F1'])
const eventTicketTypes = [{ name: 'General admission', price: 799 }, { name: 'Premium', price: 1299 }, { name: 'VIP', price: 1999 }]
const attractionTicketTypes = [{ name: 'Adult', price: 150 }, { name: 'Child', price: 100 }, { name: 'Family (2+2)', price: 450 }]
const diningTables = ['Window table', 'Terrace table', 'Indoor table', 'Lounge table']

export default function ExperienceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const experience = experiences.find((item) => item.id === id)
  const [selectedSession, setSelectedSession] = useState('')
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [showSeatMap, setShowSeatMap] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState('')
  const [ticketQuantity, setTicketQuantity] = useState(1)
  const [visitDate, setVisitDate] = useState('')
  const [partySize, setPartySize] = useState('2')
  const [selectedTable, setSelectedTable] = useState('')
  const [showReview, setShowReview] = useState(false)

  const availableSessions = sessions[experience?.id ?? ''] ?? ['10:00 AM', '1:00 PM', '4:00 PM']
  const isCinema = experience?.experienceType === 'cinema'
  const isStadium = experience?.experienceType === 'stadium'
  const category = experience?.category
  const isEvent = category === 'Events'
  const isDining = category === 'Dining'
  const isAttraction = category === 'Attractions'
  const isFlight = category === 'Flights'

  const ticketOptions = isEvent ? eventTicketTypes : attractionTicketTypes
  const chosenTicket = ticketOptions.find((ticket) => ticket.name === selectedTicket)
  const total = useMemo(() => {
    if (isCinema || isStadium) return selectedSeats.length * (experience?.priceFrom ?? 0)
    if (isDining) return experience?.priceFrom ?? 0
    return (chosenTicket?.price ?? experience?.priceFrom ?? 0) * ticketQuantity
  }, [isCinema, isStadium, isDining, selectedSeats, experience, chosenTicket, ticketQuantity])

  if (!experience) {
    return <PortalLayout portal="customer"><div className="experience-not-found"><h1>Experience not found</h1><p>This listing may have been removed from the demo marketplace.</p><Link to="/customer/discover">Back to discovery</Link></div></PortalLayout>
  }

  const toggleSeat = (seat: string) => {
    if (unavailableSeats.has(seat)) return
    setSelectedSeats((current) => current.includes(seat) ? current.filter((item) => item !== seat) : [...current, seat])
  }

  const chooseSession = (session: string) => {
    setSelectedSession(session)
    setShowSeatMap(false)
    setShowReview(false)
    setSelectedSeats([])
  }

  const proceedToCheckout = (details: Array<{ label: string; value: string }>) => {
    saveBookingDraft({
      category: experience.category,
      title: experience.title,
      venue: experience.venueName,
      schedule: isDining ? `${visitDate} · ${selectedSession}` : `${experience.dateLabel} · ${selectedSession}`,
      details,
      total,
      currency: 'INR',
    })
    navigate('/customer/checkout')
  }

  const canContinue = (isCinema || isStadium)
    ? Boolean(selectedSession)
    : isEvent || isAttraction
      ? Boolean(selectedSession && selectedTicket)
      : isDining
        ? Boolean(visitDate && selectedSession && selectedTable)
        : false

  return (
    <PortalLayout portal="customer">
      <div className="experience-detail-back"><Link to="/customer/discover">← Back to discovery</Link></div>
      <section className="experience-detail-hero">
        <div className={`experience-detail-art ${experience.accent}`}><span>{experience.category.toUpperCase()}</span><strong>{isCinema ? 'THE BIG SCREEN' : isStadium ? 'FEEL THE GAME' : isDining ? 'YOUR TABLE AWAITS' : isEvent ? 'LIVE THE MOMENT' : isAttraction ? 'A DAY TO EXPLORE' : 'YOUR NEXT EXPERIENCE'}</strong><small>{experience.mode}</small></div>
        <div className="experience-detail-copy"><span className="portal-eyebrow">{experience.category.toUpperCase()} / EXPERIENCE DETAILS</span><h1>{experience.title}</h1><p>{experience.description}</p><div className="experience-detail-facts"><span>⌖ {experience.location}</span><span>★ {experience.rating} demo rating</span><span>FROM ₹{experience.priceFrom.toLocaleString('en-IN')}</span></div>
          {(isCinema || isStadium) && <Link className="venue-explore-link" to={`/customer/venue/${experience.id}`}>Explore this venue in 3D <span>↗</span></Link>}</div>
      </section>

      {(isCinema || isStadium) && <section className="experience-booking-panel">
        <div className="experience-panel-heading"><div><span className="portal-eyebrow">STEP 01 / PLAN YOUR VISIT</span><h2>Choose a session</h2><p>Select a session to continue. Availability is simulated for this preview.</p></div><span className="experience-venue">{experience.venueName}</span></div>
        <div className="experience-date-option"><span>AVAILABLE DATE</span><strong>{experience.dateLabel}</strong></div>
        <div className="experience-session-grid">{availableSessions.map((session) => <button type="button" key={session} className={selectedSession === session ? 'selected' : ''} onClick={() => chooseSession(session)}>{session}</button>)}</div>
        <button type="button" className="experience-continue" disabled={!selectedSession} onClick={() => setShowSeatMap(true)}>Continue to seat selection <span>→</span></button>
      </section>}

      {showSeatMap && (isCinema || isStadium) && <section className="experience-booking-panel seat-selection-panel">
        <div className="experience-panel-heading"><div><span className="portal-eyebrow">STEP 02 / PICK YOUR SPOT</span><h2>{isCinema ? 'Auditorium seat map' : 'Stadium seat preview'}</h2><p>This is a simplified 2D demo layout, not a verified venue map.</p></div><span className="experience-session-pill">{selectedSession}</span></div>
        <div className="seat-map-screen">{isCinema ? 'SCREEN' : 'FIELD / PITCH'}</div>
        <div className="seat-map-grid">{seatRows.map((row) => <div className="seat-map-row" key={row}><span>{row}</span>{seatColumns.map((column) => { const seat = `${row}${column}`; const unavailable = unavailableSeats.has(seat); const selected = selectedSeats.includes(seat); return <button type="button" key={seat} aria-label={`Seat ${seat}`} title={`Seat ${seat}${unavailable ? ' unavailable' : ''}`} disabled={unavailable} className={unavailable ? 'unavailable' : selected ? 'selected' : ''} onClick={() => toggleSeat(seat)}>{column}</button> })}</div>)}</div>
        <div className="seat-map-legend"><span><i className="available" />Available</span><span><i className="chosen" />Selected</span><span><i className="unavailable" />Unavailable</span></div>
        <div className="seat-selection-summary"><div><small>SELECTED SEATS</small><strong>{selectedSeats.length ? [...selectedSeats].sort().join(', ') : 'None selected'}</strong></div><div><small>DEMO TOTAL</small><strong>₹{total.toLocaleString('en-IN')}</strong></div></div>
        <button type="button" className="experience-continue" disabled={selectedSeats.length === 0} onClick={() => proceedToCheckout([{ label: 'Session', value: selectedSession }, { label: 'Selected seats', value: [...selectedSeats].sort().join(', ') }])}>Continue to checkout <span>→</span></button>
        <p className="experience-coming-soon">Seat selection is local demo state only. Booking holds, live inventory, payments and confirmation are not connected yet.</p>
      </section>}

      {isEvent && <section className="experience-booking-panel">
        <div className="experience-panel-heading"><div><span className="portal-eyebrow">STEP 01 / EVENT TICKETS</span><h2>Choose your ticket category</h2><p>Pick the access level that suits your evening.</p></div><span className="experience-venue">{experience.venueName}</span></div>
        <div className="experience-date-option"><span>EVENT DATE</span><strong>{experience.dateLabel}</strong></div>
        <div className="experience-session-grid">{availableSessions.map((session) => <button type="button" key={session} className={selectedSession === session ? 'selected' : ''} onClick={() => { chooseSession(session); setSelectedTicket('') }}>{session}</button>)}</div>
        <div className="category-choice-grid">{eventTicketTypes.map((ticket) => <button type="button" key={ticket.name} className={selectedTicket === ticket.name ? 'category-choice selected' : 'category-choice'} onClick={() => { setSelectedTicket(ticket.name); setShowReview(false) }}><span>{ticket.name}</span><strong>₹{ticket.price.toLocaleString('en-IN')}</strong><small>Per person · demo price</small></button>)}</div>
        <div className="quantity-control"><span>Number of tickets</span><div><button type="button" aria-label="Decrease tickets" disabled={ticketQuantity <= 1} onClick={() => setTicketQuantity((value) => Math.max(1, value - 1))}>−</button><strong>{ticketQuantity}</strong><button type="button" aria-label="Increase tickets" disabled={ticketQuantity >= 8} onClick={() => setTicketQuantity((value) => Math.min(8, value + 1))}>+</button></div></div>
        <button type="button" className="experience-continue" disabled={!canContinue} onClick={() => setShowReview(true)}>Continue to ticket summary <span>→</span></button>
      </section>}

      {isDining && <section className="experience-booking-panel">
        <div className="experience-panel-heading"><div><span className="portal-eyebrow">STEP 01 / TABLE RESERVATION</span><h2>Plan your dining experience</h2><p>Choose a date, arrival time, party size and preferred table.</p></div><span className="experience-venue">{experience.venueName}</span></div>
        <div className="category-form-grid"><label>Reservation date<input type="date" value={visitDate} min={new Date().toISOString().slice(0, 10)} onChange={(event) => { setVisitDate(event.target.value); setShowReview(false) }} /></label><label>Party size<select value={partySize} onChange={(event) => { setPartySize(event.target.value); setSelectedTable(''); setShowReview(false) }}>{['1','2','3','4','5','6','7','8'].map((size) => <option key={size} value={size}>{size} {size === '1' ? 'guest' : 'guests'}</option>)}</select></label></div>
        <div className="category-subheading">Choose an arrival time</div>
        <div className="experience-session-grid">{availableSessions.map((session) => <button type="button" key={session} className={selectedSession === session ? 'selected' : ''} onClick={() => { chooseSession(session); setSelectedTable('') }}>{session}</button>)}</div>
        <div className="category-subheading">Choose your preferred table</div>
        <div className="category-choice-grid">{diningTables.map((table, index) => <button type="button" key={table} className={selectedTable === table ? 'category-choice selected' : 'category-choice'} onClick={() => { setSelectedTable(table); setShowReview(false) }}><span>{table}</span><strong>{index === 0 ? 'Best view' : index === 1 ? 'Open air' : index === 2 ? 'Indoor' : 'Relaxed'}</strong><small>Seats up to {index === 3 ? 4 : 6} · request preference</small></button>)}</div>
        <p className="experience-coming-soon">Table choices are preference requests in this demo; actual restaurant availability and confirmation are not connected.</p>
        <button type="button" className="experience-continue" disabled={!canContinue} onClick={() => setShowReview(true)}>Continue to reservation summary <span>→</span></button>
      </section>}

      {isAttraction && <section className="experience-booking-panel">
        <div className="experience-panel-heading"><div><span className="portal-eyebrow">STEP 01 / PLAN YOUR VISIT</span><h2>Choose your visit date and tickets</h2><p>Select an entry slot and ticket type for your visit.</p></div><span className="experience-venue">{experience.venueName}</span></div>
        <div className="category-form-grid"><label>Visit date<input type="date" value={visitDate} min={new Date().toISOString().slice(0, 10)} onChange={(event) => { setVisitDate(event.target.value); setShowReview(false) }} /></label></div>
        <div className="category-subheading">Entry time</div>
        <div className="experience-session-grid">{availableSessions.map((session) => <button type="button" key={session} className={selectedSession === session ? 'selected' : ''} onClick={() => { chooseSession(session); setSelectedTicket('') }}>{session}</button>)}</div>
        <div className="category-subheading">Ticket type</div>
        <div className="category-choice-grid">{attractionTicketTypes.map((ticket) => <button type="button" key={ticket.name} className={selectedTicket === ticket.name ? 'category-choice selected' : 'category-choice'} onClick={() => { setSelectedTicket(ticket.name); setShowReview(false) }}><span>{ticket.name}</span><strong>₹{ticket.price.toLocaleString('en-IN')}</strong><small>Demo entry price</small></button>)}</div>
        <div className="quantity-control"><span>Number of tickets</span><div><button type="button" aria-label="Decrease tickets" disabled={ticketQuantity <= 1} onClick={() => setTicketQuantity((value) => Math.max(1, value - 1))}>−</button><strong>{ticketQuantity}</strong><button type="button" aria-label="Increase tickets" disabled={ticketQuantity >= 8} onClick={() => setTicketQuantity((value) => Math.min(8, value + 1))}>+</button></div></div>
        <button type="button" className="experience-continue" disabled={!visitDate || !canContinue} onClick={() => setShowReview(true)}>Continue to ticket summary <span>→</span></button>
      </section>}

      {isFlight && <section className="experience-booking-panel"><span className="portal-eyebrow">FLIGHT BOOKING / UPCOMING MODULE</span><h2>Flight search is coming in a dedicated flow.</h2><p className="experience-coming-soon">Flights require route, travel dates, passenger details, fare selection and optional seat selection. We will implement these separately rather than reusing the event or venue workflow.</p></section>}

      {showReview && (isEvent || isDining || isAttraction) && <section className="experience-booking-panel category-review-panel">
        <span className="portal-eyebrow">STEP 02 / REVIEW YOUR SELECTION</span><h2>{isDining ? 'Reservation request summary' : 'Ticket selection summary'}</h2>
        <div className="category-review-list"><div><span>Experience</span><strong>{experience.title}</strong></div>{visitDate && <div><span>{isDining ? 'Reservation date' : 'Visit date'}</span><strong>{visitDate}</strong></div>}<div><span>{isDining ? 'Arrival time' : isAttraction ? 'Entry time' : 'Session'}</span><strong>{selectedSession}</strong></div>{isDining ? <><div><span>Party size</span><strong>{partySize} guests</strong></div><div><span>Preferred table</span><strong>{selectedTable}</strong></div></> : <><div><span>Ticket type</span><strong>{selectedTicket}</strong></div><div><span>Quantity</span><strong>{ticketQuantity}</strong></div></>}</div>
        <div className="seat-selection-summary"><div><small>{isDining ? 'ESTIMATED MINIMUM' : 'DEMO TOTAL'}</small><strong>₹{total.toLocaleString('en-IN')}</strong></div><div><small>STATUS</small><strong>Not booked</strong></div></div>
        <button type="button" className="experience-continue" onClick={() => proceedToCheckout(isDining ? [{ label: 'Party size', value: `${partySize} guests` }, { label: 'Preferred table', value: selectedTable }] : [{ label: 'Ticket type', value: selectedTicket }, { label: 'Quantity', value: String(ticketQuantity) }])}>Continue to checkout <span>→</span></button>
        <p className="experience-coming-soon">This is a review-only preview. No reservation or ticket has been created and no payment has been taken.</p>
      </section>}

      <p className="discovery-demo-disclaimer">VYBE preview data · Listing details, dates, sessions, ticket prices, table preferences and availability are illustrative, not live inventory.</p>
    </PortalLayout>
  )
}
