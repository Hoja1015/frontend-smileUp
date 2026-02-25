export interface User {
  id: number
  email: string
  firstName: string
  lastName?: string
  name: string
  initials: string
  color: string
  room?: string
  building?: string
  residence?: string
  xp: number
  xpMax: number
  points: number
  level: 'Bronze' | 'Silver' | 'Gold' | 'Legend'
  badges: string[]
  createdAt?: string
  totalResidents?: number
}

export interface Activity {
  id: number
  name: string
  slug: string
  emoji: string
  xp: number
  category: 'quotidien' | 'hebdo' | 'special'
  description?: string
  color?: string
  status: 'not_started' | 'ongoing' | 'completed'
  progress: number
}

export interface ResidEvent {
  id: number
  name: string
  emoji?: string
  day: string
  month: string
  time: string
  place?: string
  xp: number
  extra?: string
  date: string
}

export interface Badge {
  id: number
  name: string
  slug: string
  emoji: string
  xp: number
  hint?: string
  unlocked: boolean
}

export interface ChatRoom {
  id: number
  name: string
  slug: string
  icon?: string
  iconBg?: string
  subtitle?: string
  type: 'general' | 'ai' | 'private'
  topic: string
  lastMsg?: string
  unread: number
}

export interface Message {
  id: number
  from: string
  initials: string
  color: string
  text: string
  type: 'user' | 'ai' | 'system'
  sent: boolean
  senderId?: number
  roomSlug?: string
  time: string
  date: string
}

export interface LeaderboardEntry {
  rank: number
  id: number
  name: string
  fullName: string
  initials: string
  color: string
  pts: number
  level: string
  badgeCount: number
  isMe: boolean
}

export interface Notification {
  id: number
  type: 'message' | 'activity' | 'badge' | 'xp' | 'event' | 'classement'
  title: string
  body: string
  emoji: string
  read: boolean
  createdAt: string
  link?: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface MeResponse {
  user: User
  checkinDone: boolean
  checkinXP: number
}

export interface LeaderboardResponse {
  leaderboard: LeaderboardEntry[]
  myRank: number
  total: number
}

export interface MessagesResponse {
  messages: Message[]
  topic: string
}

export interface ActivityProgressResponse {
  userActivity: { id: number; status: string; progress: number }
  xpEarned?: number
  newBadges?: Badge[]
  user?: User
  message?: string
}