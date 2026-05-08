import fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import rateLimit from '@fastify/rate-limit'
import multipart from '@fastify/multipart'
import { Server } from 'socket.io'

import { db } from './shared/config/db/client.js'
import { env } from './shared/config/env.js'
import { AppError } from './shared/errors/app-error.js'
import { registerEventRoutes } from './modules/events/events.routes.js'
import { registerParticipationRoutes } from './modules/participations/participations.routes.js'
import { registerUploadRoutes } from './modules/uploads/uploads.routes.js'
import { registerRealtime } from './modules/realtime/realtime.js'

declare module 'fastify' {
  interface FastifyInstance {
    db: typeof db
    io: Server
    env: typeof env
  }
}

export const buildApp = () => {
  const app = fastify({
    logger: true
  })

  const io = new Server(app.server, {
    cors: {
      origin: env.CORS_ORIGIN
    }
  })

  app.decorate('db', db)
  app.decorate('io', io)
  app.decorate('env', env)

  app.register(cors, { origin: env.CORS_ORIGIN })
  app.register(helmet)
  app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW
  })
  app.register(multipart)

  app.register(async (instance) => {
    instance.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }))
    await registerEventRoutes(instance)
    await registerParticipationRoutes(instance)
    await registerUploadRoutes(instance)
  }, { prefix: '/api/v1' })

  registerRealtime(app)

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        code: error.code,
        message: error.message,
        details: error.details ?? null
      })
    }

    app.log.error(error)
    return reply.status(500).send({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Erro interno'
    })
  })

  return { app }
}
