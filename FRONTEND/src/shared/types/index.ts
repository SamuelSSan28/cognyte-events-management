export type EventStatus = 'STARTED' | 'PAUSED' | 'COMPLETED'

export interface Participant {
  id: number
  name: string
  email: string
}

export interface EventData {
  id: number
  title: string
  description?: string
  startDate: string // ISO datetime
  endDate: string // ISO datetime
  price: number
  status: EventStatus
  location?: string
  participants?: Participant[]
}

export interface User {
  id: number
  email: string
  name: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  user: User
}
