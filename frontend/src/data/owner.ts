export type OwnerListingStatus = 'Draft' | 'Published' | 'Under review'
export type OwnerListing = {
  id: string
  name: string
  category: 'Cinema' | 'Sports' | 'Events' | 'Dining' | 'Attractions'
  location: string
  capacity: number
  status: OwnerListingStatus
  updatedAt: string
}

const LISTINGS_KEY = 'vybe.ownerListings'
const SEED_LISTINGS: OwnerListing[] = [
  { id: 'owner-listing-1', name: 'Aurora Cinemas — Screen 1', category: 'Cinema', location: 'South City, Kolkata', capacity: 180, status: 'Published', updatedAt: '2026-12-20' },
  { id: 'owner-listing-2', name: 'The Riverside Arena', category: 'Events', location: 'New Town, Kolkata', capacity: 2400, status: 'Draft', updatedAt: '2026-12-22' },
  { id: 'owner-listing-3', name: 'Skyline Dining Room', category: 'Dining', location: 'Park Street, Kolkata', capacity: 64, status: 'Under review', updatedAt: '2026-12-18' },
]

export function getOwnerListings(): OwnerListing[] {
  try {
    const stored = localStorage.getItem(LISTINGS_KEY)
    if (stored) return JSON.parse(stored) as OwnerListing[]
    localStorage.setItem(LISTINGS_KEY, JSON.stringify(SEED_LISTINGS))
  } catch {
    return SEED_LISTINGS
  }
  return SEED_LISTINGS
}

export function saveOwnerListings(listings: OwnerListing[]) {
  localStorage.setItem(LISTINGS_KEY, JSON.stringify(listings))
}

export type StudioZone = { id: string; name: string; rows: number; seatsPerRow: number; color: string }
export type StudioLayout = {
  venueName: string
  venueType: 'Cinema' | 'Stadium' | 'Event hall'
  stageLabel: string
  zones: StudioZone[]
  updatedAt: string
}

const STUDIO_KEY = 'vybe.ownerStudio'
const DEFAULT_LAYOUT: StudioLayout = {
  venueName: 'Aurora Cinemas — Screen 1',
  venueType: 'Cinema',
  stageLabel: 'SCREEN',
  zones: [
    { id: 'zone-a', name: 'Premium', rows: 3, seatsPerRow: 8, color: '#a78bfa' },
    { id: 'zone-b', name: 'Standard', rows: 5, seatsPerRow: 12, color: '#60a5fa' },
    { id: 'zone-c', name: 'Economy', rows: 4, seatsPerRow: 14, color: '#34d399' },
  ],
  updatedAt: '',
}

export function getStudioLayout(): StudioLayout {
  try {
    const stored = localStorage.getItem(STUDIO_KEY)
    return stored ? JSON.parse(stored) as StudioLayout : DEFAULT_LAYOUT
  } catch {
    return DEFAULT_LAYOUT
  }
}

export function saveStudioLayout(layout: StudioLayout) {
  const next = { ...layout, updatedAt: new Date().toISOString() }
  localStorage.setItem(STUDIO_KEY, JSON.stringify(next))
  return next
}
