export type BookingDraft = {
  category: string
  title: string
  venue: string
  schedule: string
  details: Array<{ label: string; value: string }>
  total: number
  currency: 'INR'
}

export type BookingRecord = BookingDraft & {
  id: string
  reference: string
  ticketCode: string
  status: 'CONFIRMED'
  customerName: string
  email: string
  phone: string
  createdAt: string
}

const DRAFT_KEY = 'vybe.bookingDraft'
const BOOKINGS_KEY = 'vybe.bookings'

export function saveBookingDraft(draft: BookingDraft) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
}

export function getBookingDraft(): BookingDraft | null {
  try {
    const value = localStorage.getItem(DRAFT_KEY)
    return value ? JSON.parse(value) as BookingDraft : null
  } catch {
    return null
  }
}

export function clearBookingDraft() {
  localStorage.removeItem(DRAFT_KEY)
}

export function getBookings(): BookingRecord[] {
  try {
    const value = localStorage.getItem(BOOKINGS_KEY)
    return value ? JSON.parse(value) as BookingRecord[] : []
  } catch {
    return []
  }
}

export function createDemoBooking(
  draft: BookingDraft,
  customer: { name: string; email: string; phone: string },
): BookingRecord {
  const reference = `VYB-${Date.now().toString(36).toUpperCase()}`
  const booking: BookingRecord = {
    ...draft,
    id: reference,
    reference,
    ticketCode: `TKT-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    status: 'CONFIRMED',
    customerName: customer.name.trim(),
    email: customer.email.trim(),
    phone: customer.phone.trim(),
    createdAt: new Date().toISOString(),
  }
  const bookings = getBookings()
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify([booking, ...bookings]))
  clearBookingDraft()
  return booking
}

export function getBookingById(id: string): BookingRecord | undefined {
  return getBookings().find((booking) => booking.id === id)
}
