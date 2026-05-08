import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'

import { StatusBadge } from '../components/status-badge'
import { useEventRealtime } from '../hooks/use-event-realtime'
import { eventService } from '../services/event-service'

export default function EventPage() {
  const { slug } = useParams()
  const [editToken, setEditToken] = useState('')
  const [loading, setLoading] = useState(false)

  const eventQuery = useQuery({
    queryKey: ['event', slug],
    queryFn: () => eventService.getEvent(slug ?? ''),
    enabled: Boolean(slug)
  })

  const participantsQuery = useQuery({
    queryKey: ['event', slug, 'participants'],
    queryFn: () => eventService.getParticipants(slug ?? ''),
    enabled: Boolean(slug)
  })

  useEventRealtime(slug, [eventQuery, participantsQuery])

  const onSubmit = async (formData: FormData) => {
    if (!slug) return
    setLoading(true)
    try {
      const payload = {
        participantName: String(formData.get('participantName') ?? ''),
        participantPhone: String(formData.get('participantPhone') ?? '') || undefined,
        status: String(formData.get('status') ?? 'going') as 'going' | 'maybe' | 'not_going',
        companionsCount: Number(formData.get('companionsCount') || 0),
        itemToBring: String(formData.get('itemToBring') ?? '') || undefined,
        notes: String(formData.get('notes') ?? '') || undefined
      }

      if (editToken) {
        await eventService.updateParticipation(editToken, payload)
      } else {
        const response = await eventService.participate(slug, payload)
        setEditToken(response.editToken)
      }

      await participantsQuery.refetch()
    } finally {
      setLoading(false)
    }
  }

  const participants = participantsQuery.data?.participants ?? []

  return (
    <main className='mx-auto max-w-2xl space-y-4 p-4'>
      <section className='card bg-base-100 shadow'>
        <div className='card-body'>
          <h1 className='card-title'>{eventQuery.data?.title ?? 'Carregando evento...'}</h1>
          <p>{eventQuery.data?.description}</p>
          <p className='text-sm'>{eventQuery.data?.location}</p>
          <p className='text-sm'>
            {eventQuery.data?.eventDate} às {eventQuery.data?.eventTime}
          </p>
        </div>
      </section>

      <section className='card bg-base-100 shadow'>
        <div className='card-body'>
          <h2 className='card-title text-lg'>Confirmar presença</h2>
          <form
            className='space-y-2'
            onSubmit={(event) => {
              event.preventDefault()
              onSubmit(new FormData(event.currentTarget))
            }}
          >
            <input className='input input-bordered w-full' name='participantName' placeholder='Seu nome' required />
            <input className='input input-bordered w-full' name='participantPhone' placeholder='Telefone (opcional)' />
            <select className='select select-bordered w-full' name='status' defaultValue='going'>
              <option value='going'>Vou</option>
              <option value='maybe'>Talvez</option>
              <option value='not_going'>Não vou</option>
            </select>
            <input className='input input-bordered w-full' name='companionsCount' type='number' min={0} defaultValue={0} />
            <input className='input input-bordered w-full' name='itemToBring' placeholder='Item que levará' />
            <textarea className='textarea textarea-bordered w-full' name='notes' placeholder='Observações' />
            <button className={`btn btn-primary w-full ${loading ? 'btn-disabled' : ''}`} type='submit'>
              {loading ? 'Salvando...' : editToken ? 'Atualizar resposta' : 'Confirmar'}
            </button>
          </form>
        </div>
      </section>

      <section className='card bg-base-100 shadow'>
        <div className='card-body'>
          <h2 className='card-title text-lg'>Participantes</h2>
          <div className='space-y-2'>
            {participants.map((item: any) => (
              <article className='rounded border border-base-300 p-3' key={item.id}>
                <div className='mb-1 flex items-center justify-between'>
                  <h3 className='font-semibold'>{item.participantName}</h3>
                  <StatusBadge status={item.status} />
                </div>
                <p className='text-sm'>Acompanhantes: {item.companionsCount}</p>
                {item.itemToBring ? <p className='text-sm'>Levará: {item.itemToBring}</p> : null}
                {item.notes ? <p className='text-sm'>{item.notes}</p> : null}
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
