export type ExperienceCategory = 'Movies' | 'Sports' | 'Events' | 'Flights' | 'Dining' | 'Attractions'

export type Experience = {
  id: string
  category: ExperienceCategory
  title: string
  subtitle: string
  location: string
  dateLabel: string
  priceFrom: number
  rating: string
  mode: '3D SEAT EXPLORER' | 'VENUE PREVIEW' | 'STANDARD LISTING'
  accent: 'violet' | 'blue' | 'pink' | 'cyan' | 'orange' | 'green'
}

export const categories: Array<'All' | ExperienceCategory> = [
  'All', 'Movies', 'Sports', 'Events', 'Flights', 'Dining', 'Attractions',
]

export const experiences: Experience[] = [
  { id: 'movie-1', category: 'Movies', title: 'The Last Horizon', subtitle: 'A cinematic journey on the big screen', location: 'INOX · South City, Kolkata', dateLabel: 'Today · Multiple shows', priceFrom: 220, rating: '4.6', mode: '3D SEAT EXPLORER', accent: 'violet' },
  { id: 'movie-2', category: 'Movies', title: 'Midnight in Mumbai', subtitle: 'A story made for the theatre', location: 'PVR · Quest Mall, Kolkata', dateLabel: 'Tomorrow · Multiple shows', priceFrom: 180, rating: '4.4', mode: '3D SEAT EXPLORER', accent: 'violet' },
  { id: 'sport-1', category: 'Sports', title: 'Kolkata at Home', subtitle: 'Feel the roar from the stands', location: 'Eden Gardens, Kolkata', dateLabel: 'Sun, 28 Dec · 7:30 PM', priceFrom: 650, rating: '4.8', mode: '3D SEAT EXPLORER', accent: 'blue' },
  { id: 'event-1', category: 'Events', title: 'Indie Nights Live', subtitle: 'An evening of independent music', location: 'Aquatica Arena, Kolkata', dateLabel: 'Sat, 3 Jan · 6:00 PM', priceFrom: 799, rating: '4.7', mode: 'VENUE PREVIEW', accent: 'pink' },
  { id: 'flight-1', category: 'Flights', title: 'Kolkata to Bengaluru', subtitle: 'Find a flight that fits your plans', location: 'Netaji Subhas Chandra Bose Airport', dateLabel: 'Flexible dates', priceFrom: 4299, rating: '—', mode: 'STANDARD LISTING', accent: 'cyan' },
  { id: 'dining-1', category: 'Dining', title: 'The Glasshouse Table', subtitle: 'A relaxed dinner with a city view', location: 'Park Street, Kolkata', dateLabel: 'Today · 7 PM onwards', priceFrom: 900, rating: '4.5', mode: 'VENUE PREVIEW', accent: 'orange' },
  { id: 'attraction-1', category: 'Attractions', title: 'A Day at the Science City', subtitle: 'Explore, learn and experience more', location: 'Science City, Kolkata', dateLabel: 'Open daily · 10 AM', priceFrom: 150, rating: '4.3', mode: 'VENUE PREVIEW', accent: 'green' },
  { id: 'event-2', category: 'Events', title: 'The Comedy Room', subtitle: 'A night of stand-up and good company', location: 'Salt Lake, Kolkata', dateLabel: 'Fri, 9 Jan · 8:00 PM', priceFrom: 499, rating: '4.6', mode: 'VENUE PREVIEW', accent: 'pink' },
]
