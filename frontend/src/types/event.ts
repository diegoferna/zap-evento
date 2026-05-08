export interface EventItem {
  id: string
  slug: string
  title: string
  description: string | null
  eventDate: string
  eventTime: string
  location: string
  participantLimit: number | null
  pricePerPerson: string | null
  pixKey: string | null
  bannerUrl: string | null
}

export interface ParticipationItem {
  id: string
  participantName: string
  status: 'going' | 'maybe' | 'not_going'
  companionsCount: number
  itemToBring: string | null
  notes: string | null
}
