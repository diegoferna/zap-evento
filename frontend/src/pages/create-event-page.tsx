import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { eventService } from '../services/event-service'

export default function CreateEventPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (formData: FormData) => {
    setLoading(true)
    try {
      const payload = {
        title: String(formData.get('title') ?? ''),
        description: String(formData.get('description') ?? ''),
        eventDate: String(formData.get('eventDate') ?? ''),
        eventTime: String(formData.get('eventTime') ?? ''),
        location: String(formData.get('location') ?? ''),
        participantLimit: Number(formData.get('participantLimit') || 0) || undefined,
        pricePerPerson: Number(formData.get('pricePerPerson') || 0) || undefined,
        pixKey: String(formData.get('pixKey') ?? '') || undefined
      }

      const response = await eventService.createEvent(payload)
      navigate(`/evento/${response.slug}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className='mx-auto max-w-xl p-4'>
      <h1 className='mb-4 text-2xl font-bold'>Criar evento</h1>
      <form
        className='space-y-3'
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(new FormData(event.currentTarget))
        }}
      >
        <input className='input input-bordered w-full' name='title' placeholder='Nome do evento' required />
        <textarea className='textarea textarea-bordered w-full' name='description' placeholder='Descrição' />
        <div className='grid grid-cols-2 gap-2'>
          <input className='input input-bordered w-full' name='eventDate' type='date' required />
          <input className='input input-bordered w-full' name='eventTime' type='time' required />
        </div>
        <input className='input input-bordered w-full' name='location' placeholder='Local' required />
        <input className='input input-bordered w-full' name='participantLimit' placeholder='Limite (opcional)' type='number' min={1} />
        <input className='input input-bordered w-full' name='pricePerPerson' placeholder='Valor por pessoa (opcional)' type='number' step='0.01' />
        <input className='input input-bordered w-full' name='pixKey' placeholder='Chave Pix (opcional)' />
        <button className={`btn btn-primary w-full ${loading ? 'btn-disabled' : ''}`} type='submit'>
          {loading ? 'Criando...' : 'Criar evento'}
        </button>
      </form>
    </main>
  )
}
