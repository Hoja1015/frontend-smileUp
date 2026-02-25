import api from './axios.ts'

// Types optionnels pour structurer les données
export interface EventItem {
  id: number
  title: string
  description?: string
  date?: string
  [key: string]: any
}

// GET /events
export const getEventsApi = () =>
  api.get<EventItem[]>('/events')
