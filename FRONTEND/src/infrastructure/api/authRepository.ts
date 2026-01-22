import axios from 'axios'
import { IAuthRepository } from '@/domain/repositories/IAuthRepository'
import { User } from '@/domain/entities/User'
import { LoginCredentials, AuthResponse } from '@/shared/types'
import { apiClient } from './client'
import { LocalStorageAdapter } from '../storage/localStorage'

export class AuthRepository implements IAuthRepository {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials)
      const authData = response.data

      // Validate response structure
      if (!authData.token || !authData.user) {
        throw new Error('Resposta de autenticação inválida')
      }

      // Store token and user
      LocalStorageAdapter.setToken(authData.token)
      LocalStorageAdapter.setUser(authData.user)

      return authData
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          throw new Error('Credenciais inválidas')
        }
      }
      throw new Error('Erro ao fazer login')
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const storedUser = LocalStorageAdapter.getUser()
      if (!storedUser) {
        return null
      }

      // Validate user structure
      const userData = storedUser as { id: number; email: string; name: string }
      if (!userData.id || !userData.email || !userData.name) {
        return null
      }

      return User.create(userData)
    } catch {
      return null
    }
  }

  async logout(): Promise<void> {
    try {
      LocalStorageAdapter.removeToken()
    } catch (error) {
      console.error('Failed to logout:', error)
    }
  }
}
