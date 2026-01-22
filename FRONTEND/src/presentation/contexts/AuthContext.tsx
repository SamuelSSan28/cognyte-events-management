import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User } from '@/domain/entities/User'
import { LoginUseCase } from '@/application/auth/LoginUseCase'
import { LogoutUseCase } from '@/application/auth/LogoutUseCase'
import { GetCurrentUserUseCase } from '@/application/auth/GetCurrentUserUseCase'
import { AuthRepository } from '@/infrastructure/api/authRepository'
import { LoginCredentials } from '@/shared/types'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const authRepository = new AuthRepository()
const loginUseCase = new LoginUseCase(authRepository)
const logoutUseCase = new LogoutUseCase(authRepository)
const getCurrentUserUseCase = new GetCurrentUserUseCase(authRepository)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await getCurrentUserUseCase.execute()
        setUser(currentUser)
      } catch (error) {
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadUser()
  }, [])

  const login = async (credentials: LoginCredentials) => {
    try {
      const authResponse = await loginUseCase.execute(credentials)
      const userEntity = User.create(authResponse.user)
      setUser(userEntity)
    } catch (error) {
      throw error
    }
  }

  const logout = async () => {
    try {
      await logoutUseCase.execute()
      setUser(null)
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
