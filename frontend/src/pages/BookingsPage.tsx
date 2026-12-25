import { Link } from 'react-router-dom'
import PortalLayout from './PortalLayout'
import { getBookings } from '../data/booking'

export default function BookingsPage() {
  const bookings = getBookings()
  return (
    <PortalLayout portal="customer">
      <section className="booking-flow-page">
        <header className="booking-flow-heading">
          <span className="portal-eyebrow">CUSTOMER SPACE / MY BOOKINGS</span>
          <h1>Your experiences, <span>in one place.</span></h1>
          <p>Find your demo confirmations and open their digital ticket details.</p>
        </header>
        {bookings.length === 0 ? (
          <div className="booking-empty booking-panel">
            <h2>No bookings yet.</h2>
            <p>Your confirmed demo bookings will appear here after checkout.</p>
            <Link className="portal-primary-link" to="/customer/discover">Explore experiences ↗</Link>
          </div>
        ) : (
          <div className="booking-list">
            {bookings.map((booking) => (
              <article className="booking-list-card booking-panel" key={booking.id}>
                <div><span className="portal-eyebrow">{booking.category} / {booking.reference}</span><h2>{booking.title}</h2><p>{booking.venue} · {booking.schedule}</p><small>Booked by {booking.customerName} · {new Date(booking.createdAt).toLocaleString()}</small></div>
                <div className="booking-list-side"><strong>₹{booking.total.toLocaleString('en-IN')}</strong><span className="ticket-confirmed">DEMO CONFIRMED</span><Link className="portal-primary-link" to={`/customer/ticket/${booking.id}`}>Open ticket ↗</Link></div>
              </article>
            ))}
          </div>
        )}
      </section>
    </PortalLayout>
  )
}
