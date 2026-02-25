import api from './axios'

// GET /api/activities → { activities: Activity[] }
export const getActivitiesApi = () =>
  api.get('/activities')

// GET /api/events → { events: ResidEvent[] }
export const getEventsApi = () =>
  api.get('/events')

// POST /api/activities/{id}/start
export const startActivityApi = (id: number) =>
  api.post(`/activities/${id}/start`)

// PATCH /api/activities/{id}/progress
export const updateProgressApi = (id: number, progress: number) =>
  api.patch(`/activities/${id}/progress`, { progress })

// GET /api/badges → { badges: Badge[] }
export const getBadgesApi = () =>
  api.get('/badges')
