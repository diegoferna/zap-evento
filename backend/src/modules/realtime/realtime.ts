import { FastifyInstance } from 'fastify'

export const registerRealtime = (app: FastifyInstance): void => {
  app.io.of('/events').on('connection', (socket) => {
    socket.on('event:join', (payload: { slug: string }) => {
      socket.join(`event:${payload.slug}`)
    })

    socket.on('event:leave', (payload: { slug: string }) => {
      socket.leave(`event:${payload.slug}`)
    })
  })
}
