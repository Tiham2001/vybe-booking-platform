import { useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import PortalPage from './pages/PortalPage'
import DiscoveryPage from './pages/DiscoveryPage'
import PortalSectionPage from './pages/PortalSectionPage'
import ExperienceDetailPage from './pages/ExperienceDetailPage'
import FlightsPage from './pages/FlightsPage'
import CheckoutPage from './pages/CheckoutPage'
import TicketPage from './pages/TicketPage'
import BookingsPage from './pages/BookingsPage'
import OwnerDashboardPage from './pages/OwnerDashboardPage'
import OwnerListingsPage from './pages/OwnerListingsPage'
import OwnerStudioPage from './pages/OwnerStudioPage'
import VenueExplorerPage from './pages/VenueExplorerPage'

const categories = [
  { id: 'movies', label: 'Movies', icon: '▣', detail: 'The big screen, your perfect seat', tone: 'violet' },
  { id: 'sports', label: 'Sports', icon: '◉', detail: 'Feel every moment from the stands', tone: 'blue' },
  { id: 'events', label: 'Live events', icon: '♫', detail: 'Concerts, comedy and more', tone: 'pink' },
  { id: 'flights', label: 'Flights', icon: '✈', detail: 'Your next journey starts here', tone: 'cyan' },
  { id: 'dining', label: 'Dining', icon: '♨', detail: 'Find your table and your vibe', tone: 'orange' },
  { id: 'attractions', label: 'Experiences', icon: '✧', detail: 'Discover places worth exploring', tone: 'green' },
]

const experiences = [
  { type: 'CINEMA', title: 'A better way to choose your seat', subtitle: 'Explore the auditorium. Compare rows. Preview your view.', tag: '3D SEAT EXPLORER', art: 'cinema-art' },
  { type: 'SPORTS', title: 'Get closer to the game', subtitle: 'Find your stand, inspect the pitch view, and pick your spot.', tag: 'STADIUM MODE', art: 'stadium-art' },
]

function HomePage() {
  const [activeCategory, setActiveCategory] = useState('movies')
  const [location, setLocation] = useState('Kolkata')

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="VYBE home"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-active" href="#discover">Discover</a>
          <a href="#explore">Explore 3D</a>
          <a href="#how-it-works">How it works</a>
        </nav>
        <div className="header-actions">
          <button className="location-button" onClick={() => setLocation(location === 'Kolkata' ? 'Bengaluru' : 'Kolkata')} aria-label="Switch demo location">⌖ <span>{location}</span> <span className="chevron">⌄</span></button>
          <button className="sign-in">Sign in</button>
          <button className="menu-button" aria-label="Open menu">☰</button>
        </div>
      </header>

      <main>
        <section className="hero" id="discover">
          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-line" /> THE WORLD, WITH A BETTER VIEW</div>
            <h1>Don't just book it.<br /><span>Experience it.</span></h1>
            <p className="hero-copy">Step inside before you step out. Discover places, explore your view, and book with confidence.</p>
            <div className="search-panel">
              <div className="search-category"><span className="search-icon">⌕</span><div><small>WHAT ARE YOU LOOKING FOR?</small><strong>{categories.find(c => c.id === activeCategory)?.label}</strong></div></div>
              <div className="search-divider" />
              <div className="search-category location-field"><span className="search-icon">⌖</span><div><small>YOUR LOCATION</small><strong>{location}</strong></div></div>
              <button className="search-button" onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' })}>Explore <span>↗</span></button>
            </div>
            <div className="hero-note"><span className="pulse-dot" /> A new dimension to discovering experiences</div>
          </div>
          <div className="hero-visual" aria-label="Abstract 3D-inspired glowing venue rings">
            <div className="orbit orbit-outer" /><div className="orbit orbit-middle" /><div className="orbit orbit-inner" />
            <div className="visual-core"><div className="core-grid" /><span className="core-v">V</span><span className="core-caption">YOUR VIEW<br />YOUR EXPERIENCE</span></div>
            <div className="float-card card-top"><span className="mini-icon">◈</span><span><b>Explore in 3D</b><small>Before you book</small></span></div>
            <div className="float-card card-bottom"><span className="seat-dot" /><span><b>Your seat, your view</b><small>Choose with confidence</small></span></div>
          </div>
          <div className="hero-bottom-label"><span>01 / 03</span><span className="hero-bottom-line" /><span>DISCOVER DIFFERENTLY</span></div>
        </section>

        <section className="category-section section-wrap" id="categories">
          <div className="section-heading"><div><div className="eyebrow">ONE PLACE. EVERY PLAN.</div><h2>What are you in the mood for?</h2></div><a href="#explore" className="text-link">Explore all <span>↗</span></a></div>
          <div className="category-grid">
            {categories.map(category => <button key={category.id} onClick={() => setActiveCategory(category.id)} className={`category-card ${activeCategory === category.id ? 'selected' : ''}`}>
              <span className={`category-icon ${category.tone}`}>{category.icon}</span><span className="category-label">{category.label}</span><span className="category-detail">{category.detail}</span><span className="category-arrow">↗</span>
            </button>)}
          </div>
        </section>

        <section className="explore-section section-wrap" id="explore">
          <div className="section-heading"><div><div className="eyebrow">NOT JUST A TICKET</div><h2>See it before you're there.</h2><p className="section-copy">A seat is more than a row and a number. Explore the space and know what your experience could feel like.</p></div></div>
          <div className="experience-grid">
            {experiences.map(item => <article className={`experience-card ${item.art}`} key={item.type}><div className="experience-art"><div className="art-ring ring-a" /><div className="art-ring ring-b" /><div className="art-stage" /><span className="art-label">{item.type === 'CINEMA' ? 'SCREEN 01' : 'THE ARENA'}</span></div><div className="experience-info"><span className="experience-tag">{item.tag}</span><h3>{item.title}</h3><p>{item.subtitle}</p><a href="#how-it-works" className="text-link">Discover the experience <span>↗</span></a></div></article>)}
          </div>
        </section>

        <section className="how-section" id="how-it-works"><div className="section-wrap how-inner"><div><div className="eyebrow">SIMPLE BY DESIGN</div><h2>From discovery<br />to <span>that feeling.</span></h2></div><div className="steps"><div className="step"><b>01</b><div><h3>Discover</h3><p>Find the movie, match, event, or place you love.</p></div></div><div className="step"><b>02</b><div><h3>Explore</h3><p>See the venue, compare seats, and understand your view.</p></div></div><div className="step"><b>03</b><div><h3>Experience</h3><p>Book with confidence. Your next story starts here.</p></div></div></div></div></section>
      </main>

      <section className="portal-access section-wrap" aria-labelledby="portal-access-title">
        <div className="eyebrow">THE VYBE ECOSYSTEM</div>
        <div className="section-heading">
          <div><h2 id="portal-access-title">One platform. Three perspectives.</h2><p className="section-copy">A connected experience for customers, business owners and the people who keep VYBE running.</p></div>
        </div>
        <div className="portal-access-grid">
          <Link className="portal-access-card" to="/customer"><span className="portal-access-number">01 / CUSTOMER</span><strong>Find your next experience</strong><span>Discover, explore and manage your bookings.</span><span className="portal-access-arrow">↗</span></Link>
          <Link className="portal-access-card" to="/owner"><span className="portal-access-number">02 / BUSINESS</span><strong>Bring your venue to life</strong><span>Manage listings, schedules and experiences.</span><span className="portal-access-arrow">↗</span></Link>
          <Link className="portal-access-card" to="/admin"><span className="portal-access-number">03 / PLATFORM</span><strong>Operate the VYBE platform</strong><span>Review, manage and oversee the marketplace.</span><span className="portal-access-arrow">↗</span></Link>
        </div>
      </section>

      <footer className="footer"><a className="brand" href="#"><span className="brand-mark">V</span><span>VYBE<span className="brand-dot">.</span></span></a><span>Discover. Explore. Experience. Book.</span><span>© 2026 VYBE · Early access concept</span></footer>
    </div>
  )
}


function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/customer" element={<PortalPage portal="customer" />} />
      <Route path="/customer/discover" element={<DiscoveryPage />} />
      <Route path="/customer/flights" element={<FlightsPage />} />
      <Route path="/customer/checkout" element={<CheckoutPage />} />
      <Route path="/customer/bookings" element={<BookingsPage />} />
      <Route path="/customer/ticket/:bookingId" element={<TicketPage />} />
      <Route path="/owner" element={<OwnerDashboardPage />} />
      <Route path="/owner/listings" element={<OwnerListingsPage />} />
      <Route path="/owner/studio" element={<OwnerStudioPage />} />
      <Route path="/customer/experience/flight-1" element={<FlightsPage />} />
      <Route path="/customer/venue/:experienceId" element={<VenueExplorerPage />} />
      <Route path="/customer/experience/:id" element={<ExperienceDetailPage />} />
      <Route path="/:portal/:section" element={<PortalSectionPage />} />
      <Route path="/admin" element={<PortalPage portal="admin" />} />
      <Route path="*" element={<PortalPage portal="not-found" />} />
    </Routes>
  )
}

export default App
