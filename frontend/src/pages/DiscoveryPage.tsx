import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PortalLayout from './PortalLayout'
import { categories, experiences, type ExperienceCategory } from '../data/experiences'

export default function DiscoveryPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'All' | ExperienceCategory>('All')
  const [sort, setSort] = useState<'recommended' | 'price-low' | 'price-high'>('recommended')

  const visibleExperiences = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const filtered = experiences.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category
      const searchable = [item.title, item.subtitle, item.location, item.category].join(' ').toLowerCase()
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery))
    })

    if (sort === 'price-low') return [...filtered].sort((a, b) => a.priceFrom - b.priceFrom)
    if (sort === 'price-high') return [...filtered].sort((a, b) => b.priceFrom - a.priceFrom)
    return filtered
  }, [query, category, sort])

  return (
    <PortalLayout portal="customer">
      <section className="discovery-heading">
        <div>
          <span className="portal-eyebrow">DISCOVER / THE VYBE MARKETPLACE</span>
          <h1>Find something<br /><span>worth looking forward to.</span></h1>
          <p>Explore movies, matches, events and places. Your next experience is closer than you think.</p>
        </div>
        <div className="discovery-location"><span>⌖</span><div><small>SHOWING EXPERIENCES IN</small><strong>Kolkata, India</strong></div></div>
      </section>

      <section className="discovery-controls" aria-label="Search and filter experiences">
        <label className="discovery-search">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search movies, venues, events or places..." aria-label="Search experiences" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
        </label>
        <label className="discovery-sort">SORT BY
          <select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} aria-label="Sort experiences">
            <option value="recommended">Recommended</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>
      </section>

      <section className="discovery-category-row" aria-label="Filter by category">
        {categories.map((item) => <button type="button" key={item} onClick={() => item === 'Flights' ? navigate('/customer/flights') : setCategory(item)} className={category === item ? 'active' : ''}>{item}{item === 'Flights' ? ' ↗' : ''}</button>)}
      </section>

      <section className="discovery-results">
        <div className="discovery-results-heading"><div><span className="portal-eyebrow">CURATED FOR YOUR NEXT PLAN</span><h2>{category === 'All' ? 'Explore experiences' : category}</h2></div><span>{visibleExperiences.length} RESULTS</span></div>
        {visibleExperiences.length > 0 ? (
          <div className="discovery-grid">
            {visibleExperiences.map((item) => (
              <article className="discovery-card" key={item.id}>
                <div className={`discovery-art ${item.accent}`}>
                  <span className="discovery-art-category">{item.category.toUpperCase()}</span>
                  <div className="discovery-art-orbit orbit-one" /><div className="discovery-art-orbit orbit-two" />
                  <span className="discovery-art-symbol">{item.category === 'Movies' ? '▣' : item.category === 'Sports' ? '◉' : item.category === 'Events' ? '♫' : item.category === 'Flights' ? '✈' : item.category === 'Dining' ? '♨' : '✧'}</span>
                  <span className="discovery-art-mode">{item.mode}</span>
                </div>
                <div className="discovery-card-body">
                  <div className="discovery-card-title"><span>{item.category}</span><span>★ {item.rating}</span></div>
                  <h3>{item.title}</h3><p>{item.subtitle}</p>
                  <div className="discovery-meta"><span>⌖ {item.location}</span><span>◷ {item.dateLabel}</span></div>
                  <div className="discovery-card-bottom"><div><small>STARTING FROM</small><strong>₹{item.priceFrom.toLocaleString('en-IN')}</strong></div><Link className="discovery-explore-link" to={`/customer/experience/${item.id}`}>Explore <span>↗</span></Link></div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="discovery-empty"><span>⌕</span><h3>No experiences found</h3><p>Try another search or choose a different category.</p><button type="button" onClick={() => { setQuery(''); setCategory('All') }}>Clear filters</button></div>
        )}
      </section>
      <p className="discovery-demo-disclaimer">Demo marketplace · Listings, availability, ratings and prices are illustrative and are not live booking inventory.</p>
      <div className="discovery-back"><Link to="/customer">← Back to customer overview</Link></div>
    </PortalLayout>
  )
}
