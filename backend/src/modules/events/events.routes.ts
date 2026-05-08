import { randomUUID } from 'node:crypto'

import { and, eq, sql } from 'drizzle-orm'
import { FastifyInstance } from 'fastify'

import { participations, events } from '../../shared/config/db/schema.js'
import { AppError } from '../../shared/errors/app-error.js'
import { sanitizeText } from '../../shared/utils/sanitize.js'
import { createEventSchema } from './events.schemas.js'
import { participateSchema } from '../participations/participations.schemas.js'

const buildSlug = (title: string): string => {
  const base = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

  return `${base}-${Math.random().toString(36).slice(2, 8)}`
}

export const registerEventRoutes = async (app: FastifyInstance): Promise<void> => {
  app.post('/events', async (request, reply) => {
    const body = createEventSchema.parse(request.body)
    const id = randomUUID()
    const slug = buildSlug(body.title)

    await app.db.insert(events).values({
      id,
      slug,
      title: sanitizeText(body.title),
      description: body.description ? sanitizeText(body.description) : null,
      eventDate: body.eventDate,
      eventTime: body.eventTime,
      location: sanitizeText(body.location),
      participantLimit: body.participantLimit ?? null,
      pricePerPerson: body.pricePerPerson?.toString() ?? null,
      pixKey: body.pixKey ? sanitizeText(body.pixKey) : null,
      bannerUrl: body.bannerUrl ?? null
    })

    return reply.status(201).send({
      id,
      slug,
      publicUrl: `${app.env.PUBLIC_APP_URL}/evento/${slug}`
    })
  })

  app.get('/events/:slug', async (request) => {
    const params = request.params as { slug: string }

    const [event] = await app.db.select().from(events).where(eq(events.slug, params.slug)).limit(1)
    if (!event) {
      throw new AppError('Evento não encontrado', 404, 'EVENT_NOT_FOUND')
    }

    return event
  })

  app.post('/events/:slug/participate', async (request, reply) => {
    const params = request.params as { slug: string }
    const body = participateSchema.parse(request.body)

    const [event] = await app.db.select().from(events).where(eq(events.slug, params.slug)).limit(1)
    if (!event) {
      throw new AppError('Evento não encontrado', 404, 'EVENT_NOT_FOUND')
    }

    if (event.participantLimit) {
      const [occupancy] = await app.db
        .select({
          total: sql<number>`coalesce(sum(${participations.companionsCount} + 1), 0)`
        })
        .from(participations)
        .where(and(eq(participations.eventId, event.id), eq(participations.status, 'going')))

      const nextTotal = (occupancy?.total ?? 0) + (body.status === 'going' ? body.companionsCount + 1 : 0)
      if (nextTotal > event.participantLimit) {
        throw new AppError('Limite de participantes atingido', 409, 'EVENT_FULL')
      }
    }

    const participationId = randomUUID()
    const editToken = randomUUID().replace(/-/g, '') + randomUUID().replace(/-/g, '')

    await app.db.insert(participations).values({
      id: participationId,
      eventId: event.id,
      participantName: sanitizeText(body.participantName),
      participantPhone: body.participantPhone ? sanitizeText(body.participantPhone) : null,
      status: body.status,
      companionsCount: body.companionsCount,
      itemToBring: body.itemToBring ? sanitizeText(body.itemToBring) : null,
      notes: body.notes ? sanitizeText(body.notes) : null,
      editToken
    })

    app.io.to(`event:${event.slug}`).emit('participation:created', { eventSlug: event.slug })
    app.io.to(`event:${event.slug}`).emit('event:stats_updated', { eventSlug: event.slug })

    return reply.status(201).send({
      id: participationId,
      editToken
    })
  })

  app.get('/events/:slug/participants', async (request) => {
    const params = request.params as { slug: string }
    const [event] = await app.db.select().from(events).where(eq(events.slug, params.slug)).limit(1)
    if (!event) {
      throw new AppError('Evento não encontrado', 404, 'EVENT_NOT_FOUND')
    }

    const items = await app.db
      .select({
        id: participations.id,
        participantName: participations.participantName,
        status: participations.status,
        companionsCount: participations.companionsCount,
        itemToBring: participations.itemToBring,
        notes: participations.notes,
        createdAt: participations.createdAt
      })
      .from(participations)
      .where(eq(participations.eventId, event.id))

    return {
      eventSlug: event.slug,
      participants: items
    }
  })
}
