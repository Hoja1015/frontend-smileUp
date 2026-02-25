import api from './axios.ts'

// Types optionnels pour structurer les données
export interface ChatRoom {
  slug: string
  name?: string
  [key: string]: any
}

export interface Message {
  id: number
  text: string
  user?: any
  createdAt?: string
  [key: string]: any
}

export interface MercureConfig {
  url: string
  token: string
  topics: string[]
  [key: string]: any
}

// GET /chat/rooms
export const getRoomsApi = () =>
  api.get<ChatRoom[]>('/chat/rooms')

// GET /chat/rooms/:slug/messages
export const getMessagesApi = (slug: string) =>
  api.get<Message[]>(`/chat/rooms/${slug}/messages`)

// POST /chat/rooms/:slug/messages
export const sendMessageApi = (slug: string, text: string) =>
  api.post(`/chat/rooms/${slug}/messages`, { text })

// GET /chat/mercure-config
export const getMercureConfig = () =>
  api.get<MercureConfig>('/chat/mercure-config')
