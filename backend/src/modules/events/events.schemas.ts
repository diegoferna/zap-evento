import { z } from 'zod'

export const createEventSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(1000).optional(),
  eventDate: z.string().min(1),
  eventTime: z.string().min(1),
  location: z.string().min(3).max(255),
  participantLimit: z.number().int().positive().optional(),
  pricePerPerson: z.number().nonnegative().optional(),
  pixKey: z.string().max(255).optional(),
  bannerUrl: z.string().url().optional()
})

export type CreateEventInput = z.infer<typeof createEventSchema>
