import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import CreateEventPage from './pages/create-event-page'
import EventPage from './pages/event-page'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<CreateEventPage />} path='/' />
          <Route element={<EventPage />} path='/evento/:slug' />
          <Route element={<Navigate replace to='/' />} path='*' />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
