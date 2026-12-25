import { Link, Navigate, useParams } from 'react-router-dom'
import PortalLayout from './PortalLayout'
import { getBookingById } from '../data/booking'

export default function TicketPage() {
  const { bookingId = '' } = useParams<{ bookingId: string }>()
  const booking = getBookingById(bookingId)
  if (!booking) return <Navigate to="/customer/bookings" replace />

  return (
    <PortalLayout portal="customer">
      <div className="booking-flow-page">
        <header className="booking-flow-heading">
          <span className="portal-eyebrow">VYBE / DIGITAL TICKET</span>
          <h1>Your plans are <span>confirmed.</span></h1>
          <p>This is a locally stored demo confirmation, not a valid entry pass.</p>
        </header>
        <article className="digital-ticket">
          <div className="ticket-main">
            <div className="ticket-brand"><span className="brand-mark">V</span> VYBE<span className="brand-dot">.</span></div>
            <span className="ticket-confirmed">DEMO CONFIRMED</span>
            <h2>{booking.title}</h2>
            <p>{booking.venue}</p>
            <div className="ticket-details">
              <div><small>DATE / TIME</small><strong>{booking.schedule}</strong></div>
              <div><small>BOOKING REFERENCE</small><strong>{booking.reference}</strong></div>
              <div><small>BOOKED BY</small><strong>{booking.customerName}</strong></div>
              <div><small>TICKET CODE</small><strong>{booking.ticketCode}</strong></div>
            </div>
            <div className="ticket-extra-details">{booking.details.map((detail) => <span key={detail.label}>{detail.label}: <strong>{detail.value}</strong></span>)}</div>
          </div>
          <div className="ticket-stub">
            <span>VYBE ENTRY PASS</span>
            <div className="ticket-barcode" aria-label="Decorative demo barcode"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
            <strong>{booking.ticketCode}</strong>
            <small>DEMO ONLY · NOT VALID FOR ENTRY</small>
          </div>
        </article>
        <div className="ticket-actions">
          <Link className="portal-primary-link" to="/customer/bookings">View my bookings ↗</Link>
          <Link className="portal-secondary-link" to="/customer/discover">Discover more experiences</Link>
        </div>
      </div>
    </PortalLayout>
  )
}
