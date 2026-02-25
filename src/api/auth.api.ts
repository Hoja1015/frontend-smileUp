import api from './axios.ts'

export interface LoginResponse   { token: string; user: any }
export interface RegisterPayload { email: string; password: string; [key: string]: any }
export interface MeResponse      { user: any; checkinDone?: boolean; checkinXP?: number }
export interface UpdateProfilePayload { [key: string]: any }

// POST /api/login — Symfony json_login attend "username" (pas "email")
export const loginApi = (email: string, password: string) =>
  api.post<LoginResponse>('/login', { username: email, password })

// POST /api/register → { token, user }
export const registerApi = (payload: RegisterPayload) =>
  api.post<LoginResponse>('/register', payload)

// GET /api/me → { user }
export const getMeApi = () =>
  api.get<MeResponse>('/me')

// PATCH /api/me → { user }
export const updateMeApi = (data: UpdateProfilePayload) =>
  api.patch<MeResponse>('/me', data)