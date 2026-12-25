import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { saveBookingDraft } from '../data/booking'
import PortalLayout from './PortalLayout'

type Flight = { id: string; airline: string; code: string; departure: string; arrival: string; duration: string; stops: string; price: number; accent: string }

const airports = [
  { code: 'CCU', city: 'Kolkata', name: 'Netaji Subhas Chandra Bose International' },
  { code: 'BLR', city: 'Bengaluru', name: 'Kempegowda International' },
  { code: 'DEL', city: 'New Delhi', name: 'Indira Gandhi International' },
  { code: 'BOM', city: 'Mumbai', name: 'Chhatrapati Shivaji Maharaj International' },
  { code: 'HYD', city: 'Hyderabad', name: 'Rajiv Gandhi International' },
  { code: 'MAA', city: 'Chennai', name: 'Chennai International' },
]

const demoFlights: Flight[] = [
  { id: 'vy101', airline: 'Vistara Air', code: 'VA 218', departure: '06:20', arrival: '08:55', duration: '2h 35m', stops: 'Non-stop', price: 4299, accent: 'violet' },
  { id: 'vy202', airline: 'IndiGo', code: '6E 532', departure: '09:10', arrival: '11:45', duration: '2h 35m', stops: 'Non-stop', price: 4899, accent: 'blue' },
  { id: 'vy303', airline: 'Air India', code: 'AI 772', departure: '13:40', arrival: '16:20', duration: '2h 40m', stops: 'Non-stop', price: 5599, accent: 'pink' },
  { id: 'vy404', airline: 'Akasa Air', code: 'QP 1362', departure: '18:15', arrival: '21:00', duration: '2h 45m', stops: 'Non-stop', price: 5199, accent: 'orange' },
]

const today = new Date()
const dateValue = (date: Date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}
const addDays = (days: number) => { const date = new Date(); date.setDate(date.getDate() + days); return dateValue(date) }

export default function FlightsPage() {
  const navigate = useNavigate()
  const [tripType, setTripType] = useState<'one-way' | 'round-trip'>('round-trip')
  const [origin, setOrigin] = useState('CCU')
  const [destination, setDestination] = useState('BLR')
  const [departureDate, setDepartureDate] = useState(addDays(7))
  const [returnDate, setReturnDate] = useState(addDays(14))
  const [adults, setAdults] = useState(1)
  const [children, setChildren] = useState(0)
  const [infants, setInfants] = useState(0)
  const [cabin, setCabin] = useState('Economy')
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedFlight, setSelectedFlight] = useState('')
  const [fare, setFare] = useState('Standard')
  const [seat, setSeat] = useState('Auto-assign')
  const [showSummary, setShowSummary] = useState(false)

  const from = airports.find((airport) => airport.code === origin)
  const to = airports.find((airport) => airport.code === destination)
  const passengerCount = adults + children + infants
  const fareMultiplier = fare === 'Flex' ? 1.22 : fare === 'Saver' ? 0.92 : 1
  const results = useMemo(() => demoFlights.map((flight) => ({ ...flight, price: Math.round(flight.price * (cabin === 'Business' ? 2.8 : cabin === 'Premium Economy' ? 1.55 : 1) * (origin === 'CCU' && destination === 'BLR' ? 1 : 1.08)) })), [cabin, origin, destination])
  const chosenFlight = results.find((flight) => flight.id === selectedFlight)
  const tripMultiplier = tripType === 'round-trip' ? 2 : 1
  const total = chosenFlight ? Math.round((chosenFlight.price * adults * fareMultiplier + chosenFlight.price * children * 0.75 * fareMultiplier + chosenFlight.price * infants * 0.15) * tripMultiplier) : 0

  const searchFlights = () => {
    if (origin === destination || !departureDate || (tripType === 'round-trip' && (!returnDate || returnDate < departureDate))) return
    setHasSearched(true)
    setSelectedFlight('')
    setShowSummary(false)
  }

  const selectFlight = (id: string) => {
    setSelectedFlight(id)
    setShowSummary(false)
  }

  return (
    <PortalLayout portal="customer">
      <div className="flight-page">
        <div className="experience-detail-back"><Link to="/customer/discover">← Back to discovery</Link></div>
        <header className="flight-heading">
          <span className="portal-eyebrow">VYBE JOURNEYS / FLIGHT SEARCH</span>
          <h1>Your next journey<br /><span>starts here.</span></h1>
          <p>Compare flight options, choose a fare and plan your trip in one place.</p>
        </header>

        <section className="flight-search-panel">
          <div className="flight-trip-toggle" role="group" aria-label="Trip type">
            <button type="button" className={tripType === 'one-way' ? 'active' : ''} onClick={() => setTripType('one-way')}>One way</button>
            <button type="button" className={tripType === 'round-trip' ? 'active' : ''} onClick={() => setTripType('round-trip')}>Round trip</button>
          </div>
          <div className="flight-route-grid">
            <label>FROM <select value={origin} onChange={(event) => setOrigin(event.target.value)}>{airports.map((airport) => <option key={airport.code} value={airport.code}>{airport.city} ({airport.code})</option>)}</select><small>{from?.name}</small></label>
            <button type="button" className="flight-swap" aria-label="Swap origin and destination" onClick={() => { setOrigin(destination); setDestination(origin); setHasSearched(false) }}>⇄</button>
            <label>TO <select value={destination} onChange={(event) => setDestination(event.target.value)}>{airports.map((airport) => <option key={airport.code} value={airport.code}>{airport.city} ({airport.code})</option>)}</select><small>{to?.name}</small></label>
          </div>
          <div className={tripType === 'round-trip' ? 'flight-details-grid' : 'flight-details-grid one-way'}>
            <label>DEPARTURE<input type="date" min={dateValue(today)} value={departureDate} onChange={(event) => { setDepartureDate(event.target.value); if (returnDate < event.target.value) setReturnDate(event.target.value) }} /></label>
            {tripType === 'round-trip' && <label>RETURN<input type="date" min={departureDate} value={returnDate} onChange={(event) => setReturnDate(event.target.value)} /></label>}
            <label>ADULTS<div className="flight-counter"><button type="button" disabled={adults <= 1} onClick={() => setAdults((value) => Math.max(1, value - 1))}>−</button><strong>{adults}</strong><button type="button" disabled={passengerCount >= 9} onClick={() => setAdults((value) => Math.min(9 - children - infants, value + 1))}>+</button></div></label>
            <label>CHILDREN<div className="flight-counter"><button type="button" disabled={children <= 0} onClick={() => setChildren((value) => Math.max(0, value - 1))}>−</button><strong>{children}</strong><button type="button" disabled={passengerCount >= 9} onClick={() => setChildren((value) => Math.min(9 - adults - infants, value + 1))}>+</button></div></label>
            <label>INFANTS<div className="flight-counter"><button type="button" disabled={infants <= 0} onClick={() => setInfants((value) => Math.max(0, value - 1))}>−</button><strong>{infants}</strong><button type="button" disabled={infants >= adults || passengerCount >= 9} onClick={() => setInfants((value) => Math.min(adults, 9 - adults - children, value + 1))}>+</button></div></label>
            <label className="flight-cabin-label">CABIN CLASS<select value={cabin} onChange={(event) => setCabin(event.target.value)}><option>Economy</option><option>Premium Economy</option><option>Business</option></select></label>
          </div>
          {origin === destination && <p className="flight-validation">Origin and destination must be different.</p>}
          {tripType === 'round-trip' && returnDate < departureDate && <p className="flight-validation">Return date must be on or after departure date.</p>}
          <button type="button" className="experience-continue flight-search-button" disabled={origin === destination || !departureDate || (tripType === 'round-trip' && (!returnDate || returnDate < departureDate))} onClick={searchFlights}>Search flights <span>↗</span></button>
          <p className="flight-demo-note">Demo search · Sample schedules and fares only. No live airline inventory is queried.</p>
        </section>

        {hasSearched && <section className="flight-results-section">
          <div className="flight-results-heading"><div><span className="portal-eyebrow">AVAILABLE OPTIONS / DEMO</span><h2>{from?.city} <span>→</span> {to?.city}</h2><p>{departureDate}{tripType === 'round-trip' ? ` · Return ${returnDate}` : ''} · {passengerCount} passenger{passengerCount === 1 ? '' : 's'} · {cabin}</p></div><span className="flight-result-count">{results.length} flights</span></div>
          <div className="flight-results-list">{results.map((flight) => <article className={selectedFlight === flight.id ? 'flight-result-card selected' : 'flight-result-card'} key={flight.id}>
            <div className={`flight-airline-mark ${flight.accent}`}>{flight.airline.slice(0, 1)}</div>
            <div className="flight-airline"><strong>{flight.airline}</strong><small>{flight.code}</small></div>
            <div className="flight-time"><strong>{flight.departure}</strong><small>{origin}</small></div>
            <div className="flight-duration"><small>{flight.duration}</small><span /><small>{flight.stops}</small></div>
            <div className="flight-time"><strong>{flight.arrival}</strong><small>{destination}</small></div>
            <div className="flight-price"><small>FROM / PERSON</small><strong>₹{flight.price.toLocaleString('en-IN')}</strong></div>
            <button type="button" className="flight-select-button" onClick={() => selectFlight(flight.id)}>{selectedFlight === flight.id ? 'Selected' : 'Select fare'}</button>
          </article>)}</div>
          {chosenFlight && <div className="flight-fare-panel">
            <div><span className="portal-eyebrow">STEP 02 / SELECT YOUR FARE</span><h3>{chosenFlight.airline} · {chosenFlight.code}</h3><p>{chosenFlight.departure} {origin} → {chosenFlight.arrival} {destination}</p></div>
            <div className="flight-fare-options">{[{ name: 'Saver', detail: 'Lowest demo fare' }, { name: 'Standard', detail: 'Balanced flexibility' }, { name: 'Flex', detail: 'More flexible changes' }].map((option) => <button type="button" key={option.name} className={fare === option.name ? 'selected' : ''} onClick={() => { setFare(option.name); setShowSummary(false) }}><strong>{option.name}</strong><small>{option.detail}</small><b>₹{Math.round(chosenFlight.price * (option.name === 'Flex' ? 1.22 : option.name === 'Saver' ? 0.92 : 1)).toLocaleString('en-IN')}</b></button>)}</div>
            <label className="flight-seat-select">Optional seat preference<select value={seat} onChange={(event) => setSeat(event.target.value)}><option>Auto-assign</option><option>Window</option><option>Aisle</option><option>Extra legroom (request)</option></select></label>
            <div className="flight-total-row"><div><small>ESTIMATED TOTAL · {passengerCount} PASSENGERS</small><strong>₹{total.toLocaleString('en-IN')}</strong></div><button type="button" className="experience-continue" onClick={() => setShowSummary(true)}>Review trip <span>→</span></button></div>
          </div>}
        </section>}

        {showSummary && chosenFlight && <section className="flight-summary-panel">
          <span className="portal-eyebrow">STEP 03 / TRIP SUMMARY</span><h2>Ready for take-off?</h2>
          <div className="category-review-list">
            <div><span>Route</span><strong>{from?.city} ({origin}) → {to?.city} ({destination})</strong></div>
            <div><span>Trip type</span><strong>{tripType === 'round-trip' ? 'Round trip' : 'One way'}</strong></div>
            <div><span>Travel dates</span><strong>{departureDate}{tripType === 'round-trip' ? ` — ${returnDate}` : ''}</strong></div>
            <div><span>Flight</span><strong>{chosenFlight.airline} · {chosenFlight.code}</strong></div>
            <div><span>Passengers</span><strong>{adults} adult · {children} child · {infants} infant</strong></div>
            <div><span>Cabin / fare</span><strong>{cabin} · {fare}</strong></div>
            <div><span>Seat preference</span><strong>{seat}</strong></div>
          </div>
          <div className="flight-total-row"><div><small>DEMO TRIP TOTAL</small><strong>₹{total.toLocaleString('en-IN')}</strong></div><span className="flight-not-booked">Not booked</span></div>
          <p className="flight-demo-note">This is a review-only preview. No passenger details have been collected, no reservation has been created and no payment has been taken.</p>
          <button type="button" className="experience-continue" onClick={() => {
            saveBookingDraft({
              category: 'Flights',
              title: `${from?.city} to ${to?.city} flight`,
              venue: `${chosenFlight.airline} · ${chosenFlight.code}`,
              schedule: tripType === 'round-trip' ? `${departureDate} — ${returnDate}` : departureDate,
              details: [
                { label: 'Route', value: `${from?.city} (${origin}) → ${to?.city} (${destination})` },
                { label: 'Trip type', value: tripType === 'round-trip' ? 'Round trip' : 'One way' },
                { label: 'Passengers', value: `${adults} adult · ${children} child · ${infants} infant` },
                { label: 'Cabin / fare', value: `${cabin} · ${fare}` },
                { label: 'Seat preference', value: seat },
              ],
              total,
              currency: 'INR',
            })
            navigate('/customer/checkout')
          }}>Continue to checkout <span>→</span></button>
        </section>}
        <p className="discovery-demo-disclaimer">VYBE flight preview · Airlines, schedules, fares, routes and availability are illustrative demo data and do not represent real offers.</p>
      </div>
    </PortalLayout>
  )
}
