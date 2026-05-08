import { useEffect } from 'react'
import { UseQueryResult } from '@tanstack/react-query'

import { socket } from '../services/socket'

export const useEventRealtime = (slug: string | undefined, refetchers: UseQueryResult<unknown>[]): void => {
  useEffect(() => {
    if (!slug) {
      return
    }

    if (!socket.connected) {
      socket.connect()
    }

    socket.emit('event:join', { slug })
    const refresh = () => {
      refetchers.forEach((query) => {
        query.refetch()
      })
    }

    socket.on('participation:created', refresh)
    socket.on('participation:updated', refresh)
    socket.on('event:stats_updated', refresh)

    return () => {
      socket.emit('event:leave', { slug })
      socket.off('participation:created', refresh)
      socket.off('participation:updated', refresh)
      socket.off('event:stats_updated', refresh)
    }
  }, [slug, refetchers])
}
