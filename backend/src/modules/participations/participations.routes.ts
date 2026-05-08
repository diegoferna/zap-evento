import { and, eq, sql } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'

import { events, participations } from '../../shared/config/db/schema.js'
import { AppError } from '../../shared/errors/app-error.js'
import { sanitizeText } from '../../shared/utils/sanitize.js'
import { participateSchema } from './participations.schemas.js'

export const registerParticipationRoutes = async (app: FastifyInstance): Promise<void> => {
  app.put('/participations/:editToken', async (request) => {
    const params = request.params as { editToken: string }
    const body = participateSchema.parse(request.body)

    const [existing] = await app.db
      .select()
      .from(participations)
      .where(eq(participations.editToken, params.editToken))
      .limit(1)

    if (!existing) {
      throw new AppError('Token de edição inválido', 404, 'EDIT_TOKEN_NOT_FOUND')
    }

    const [event] = await app.db.select().from(events).where(eq(events.id, existing.eventId)).limit(1)
    if (!event) {
      throw new AppError('Evento não encontrado', 404, 'EVENT_NOT_FOUND')
    }

    if (event.participantLimit && body.status === 'going') {
      const [occupancy] = await app.db
        .select({
          total: sql<number>`coalesce(sum(${participations.companionsCount} + 1), 0)`
        })
        .from(participations)
        .where(and(eq(participations.eventId, event.id), eq(participations.status, 'going')))

      const currentCount = existing.status === 'going' ? existing.companionsCount + 1 : 0
      const recalculated = (occupancy?.total ?? 0) - currentCount + (body.companionsCount + 1)
      if (recalculated > event.participantLimit) {
        throw new AppError('Limite de participantes atingido', 409, 'EVENT_FULL')
      }
    }

    await app.db
      .update(participations)
      .set({
        participantName: sanitizeText(body.participantName),
        participantPhone: body.participantPhone ? sanitizeText(body.participantPhone) : null,
        status: body.status,
        companionsCount: body.companionsCount,
        itemToBring: body.itemToBring ? sanitizeText(body.itemToBring) : null,
        notes: body.notes ? sanitizeText(body.notes) : null,
        updatedAt: new Date()
      })
      .where(eq(participations.id, existing.id))

    app.io.to(`event:${event.slug}`).emit('participation:updated', { eventSlug: event.slug })
    app.io.to(`event:${event.slug}`).emit('event:stats_updated', { eventSlug: event.slug })

    return { success: true }
  })
}
