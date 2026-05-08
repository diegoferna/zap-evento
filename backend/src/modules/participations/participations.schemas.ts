import { z } from 'zod'

export const participateSchema = z.object({
  participantName: z.string().min(2).max(120),
  participantPhone: z.string().max(30).optional(),
  status: z.enum(['going', 'maybe', 'not_going']),
  companionsCount: z.number().int().min(0).default(0),
  itemToBring: z.string().max(120).optional(),
  notes: z.string().max(500).optional()
})

export type ParticipateInput = z.infer<typeof participateSchema>
