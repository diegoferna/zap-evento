import { api } from './api'

export interface CreateEventPayload {
  title: string
  description?: string
  eventDate: string
  eventTime: string
  location: string
  participantLimit?: number
  pricePerPerson?: number
  pixKey?: string
  bannerUrl?: string
}

export interface ParticipatePayload {
  participantName: string
  participantPhone?: string
  status: 'going' | 'maybe' | 'not_going'
  companionsCount: number
  itemToBring?: string
  notes?: string
}

export const eventService = {
  createEvent: async (payload: CreateEventPayload) => {
    const { data } = await api.post('/events', payload)
    return data
  },
  getEvent: async (slug: string) => {
    const { data } = await api.get(`/events/${slug}`)
    return data
  },
  getParticipants: async (slug: string) => {
    const { data } = await api.get(`/events/${slug}/participants`)
    return data
  },
  participate: async (slug: string, payload: ParticipatePayload) => {
    const { data } = await api.post(`/events/${slug}/participate`, payload)
    return data
  },
  updateParticipation: async (editToken: string, payload: ParticipatePayload) => {
    const { data } = await api.put(`/participations/${editToken}`, payload)
    return data
  }
}
