import { useState, type FormEvent } from 'react'
import PortalLayout from './PortalLayout'
import { getOwnerListings, saveOwnerListings, type OwnerListing, type OwnerListingStatus } from '../data/owner'

export default function OwnerListingsPage() {
  const [listings, setListings] = useState<OwnerListing[]>(() => getOwnerListings())
  const [name, setName] = useState('')
  const [category, setCategory] = useState<OwnerListing['category']>('Cinema')
  const [location, setLocation] = useState('Kolkata, India')
  const [capacity, setCapacity] = useState('120')
  const [showForm, setShowForm] = useState(false)

  const update = (next: OwnerListing[]) => {
    setListings(next)
    saveOwnerListings(next)
  }

  const addListing = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedCapacity = Number(capacity)
    if (!name.trim() || !location.trim() || !Number.isInteger(parsedCapacity) || parsedCapacity < 1) return
    const listing: OwnerListing = {
      id: `listing-${Date.now()}`,
      name: name.trim(),
      category,
      location: location.trim(),
      capacity: parsedCapacity,
      status: 'Draft',
      updatedAt: new Date().toISOString().slice(0, 10),
    }
    update([listing, ...listings])
    setName('')
    setCategory('Cinema')
    setLocation('Kolkata, India')
    setCapacity('120')
    setShowForm(false)
  }

  const cycleStatus = (item: OwnerListing) => {
    const nextStatus: OwnerListingStatus = item.status === 'Draft' ? 'Under review' : item.status === 'Under review' ? 'Published' : 'Draft'
    update(listings.map((listing) => listing.id === item.id ? { ...listing, status: nextStatus, updatedAt: new Date().toISOString().slice(0, 10) } : listing))
  }

  return (
    <PortalLayout portal="owner">
      <section className="owner-page-heading">
        <div><span className="portal-eyebrow">YOUR BUSINESS / LISTINGS</span><h1>Every space starts<br /><span className="owner-heading-accent">with a listing.</span></h1><p className="portal-description">Create and organize the venues and experiences you want to bring to VYBE.</p></div>
        <button className="owner-primary-button" onClick={() => setShowForm((value) => !value)}>{showForm ? 'Close form' : '+ Create listing'}</button>
      </section>

      {showForm && <form className="owner-form-card" onSubmit={addListing}>
        <div className="owner-form-heading"><div><span className="portal-eyebrow">NEW WORKSPACE LISTING</span><h2>Tell us about your space</h2></div><span className="owner-form-demo">SAVED AS DRAFT</span></div>
        <label>Listing name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Aurora Cinemas — Screen 2" required maxLength={80} /></label>
        <div className="owner-form-grid">
          <label>Category<select value={category} onChange={(event) => setCategory(event.target.value as OwnerListing['category'])}><option>Cinema</option><option>Sports</option><option>Events</option><option>Dining</option><option>Attractions</option></select></label>
          <label>Location<input value={location} onChange={(event) => setLocation(event.target.value)} required maxLength={100} /></label>
          <label>Capacity<input type="number" min="1" max="100000" value={capacity} onChange={(event) => setCapacity(event.target.value)} required /></label>
        </div>
        <p className="owner-form-note">This creates a local demo listing only. It is not submitted for real verification or published to customers.</p>
        <button className="owner-primary-button" type="submit">Save as draft ↗</button>
      </form>}

      <section className="owner-listing-section">
        <div className="workspace-section-heading"><div><span className="portal-eyebrow">YOUR CATALOGUE</span><h2>All listings</h2></div><span className="workspace-section-count">{listings.length} LISTINGS</span></div>
        {listings.length ? <div className="owner-listing-grid">{listings.map((item) => <article className="owner-listing-card" key={item.id}>
          <div className="owner-listing-art"><span>{item.category.toUpperCase()}</span><strong>{item.category === 'Cinema' ? '▣' : item.category === 'Sports' ? '◉' : item.category === 'Dining' ? '♨' : item.category === 'Events' ? '♫' : '✧'}</strong></div>
          <div className="owner-listing-body"><div className="owner-listing-title-row"><span className={`owner-status owner-status-${item.status.toLowerCase().replaceAll(' ', '-')}`}>{item.status}</span><span className="owner-capacity">{item.capacity.toLocaleString('en-IN')} capacity</span></div>
            <h3>{item.name}</h3><p>{item.category} · {item.location}</p><div className="owner-listing-actions"><span>Updated {item.updatedAt}</span><button type="button" onClick={() => cycleStatus(item)}>{item.status === 'Published' ? 'Move to draft' : item.status === 'Draft' ? 'Submit for review' : 'Mark published'} ↗</button><button type="button" className="owner-delete-button" onClick={() => update(listings.filter((listing) => listing.id !== item.id))}>Remove</button></div>
          </div>
        </article>)}</div> : <div className="owner-empty-state"><h3>No listings yet</h3><p>Create your first demo listing to start shaping your business workspace.</p><button className="owner-primary-button" onClick={() => setShowForm(true)}>Create listing</button></div>}
      </section>
      <p className="owner-demo-disclaimer">Demo workspace · Listing status changes are simulated and stored in this browser. No verification, publication or customer inventory is connected.</p>
    </PortalLayout>
  )
}
