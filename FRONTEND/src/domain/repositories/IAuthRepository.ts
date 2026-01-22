import { User } from '../entities/User'
import { LoginCredentials, AuthResponse } from '@/shared/types'

export interface IAuthRepository {
  login(credentials: LoginCredentials): Promise<AuthResponse>
  getCurrentUser(): Promise<User | null>
  logout(): Promise<void>
}
