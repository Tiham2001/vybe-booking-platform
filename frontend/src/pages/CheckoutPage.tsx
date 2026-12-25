import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import PortalLayout from './PortalLayout'
import { createDemoBooking, getBookingDraft } from '../data/booking'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const draft = getBookingDraft()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('UPI (demo)')
  const [error, setError] = useState('')

  if (!draft) return <Navigate to="/customer/discover" replace />

  const confirmBooking = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Please complete all contact details.')
      return
    }
    const booking = createDemoBooking({ ...draft, details: [...draft.details, { label: 'Payment method', value: paymentMethod }] }, { name, email, phone })
    navigate(`/customer/ticket/${booking.id}`)
  }

  return (
    <PortalLayout portal="customer">
      <div className="booking-flow-page">
        <div className="experience-detail-back"><Link to="/customer/discover">← Back to discovery</Link></div>
        <header className="booking-flow-heading">
          <span className="portal-eyebrow">VYBE CHECKOUT / STEP 01</span>
          <h1>Complete your <span>booking.</span></h1>
          <p>Review your selection and add the contact details for this demo booking.</p>
        </header>
        <div className="checkout-layout">
          <form className="checkout-form booking-panel" onSubmit={confirmBooking}>
            <span className="portal-eyebrow">CONTACT DETAILS</span>
            <h2>Who is this booking for?</h2>
            <label>Full name<input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Enter your full name" /></label>
            <label>Email address<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
            <label>Mobile number<input required type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Enter mobile number" /></label>
            <div className="checkout-payment">
              <span className="portal-eyebrow">PAYMENT METHOD / SIMULATION</span>
              <h3>Choose a demo payment option</h3>
              <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
                <option>UPI (demo)</option><option>Card (demo)</option><option>Net banking (demo)</option>
              </select>
              <p>No payment gateway is connected. This action creates a clearly labelled demo booking only; no money will be charged.</p>
            </div>
            {error && <p className="flight-validation" role="alert">{error}</p>}
            <button className="experience-continue checkout-submit" type="submit">Confirm demo booking <span>→</span></button>
          </form>
          <aside className="checkout-summary booking-panel">
            <span className="portal-eyebrow">YOUR SELECTION</span>
            <h2>{draft.title}</h2>
            <p>{draft.venue}</p>
            <div className="category-review-list">
              <div><span>Category</span><strong>{draft.category}</strong></div>
              <div><span>Schedule</span><strong>{draft.schedule}</strong></div>
              {draft.details.map((detail) => <div key={detail.label}><span>{detail.label}</span><strong>{detail.value}</strong></div>)}
            </div>
            <div className="checkout-total"><span>DEMO TOTAL</span><strong>₹{draft.total.toLocaleString('en-IN')}</strong></div>
            <p className="flight-demo-note">Illustrative price only. Inventory and pricing are not live.</p>
          </aside>
        </div>
      </div>
    </PortalLayout>
  )
}
