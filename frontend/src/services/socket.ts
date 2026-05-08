import { io } from 'socket.io-client'

const baseUrl = (import.meta.env.VITE_WS_URL ?? 'http://localhost:3333').replace(/\/$/, '')

export const socket = io(`${baseUrl}/events`, {
  autoConnect: false
})
