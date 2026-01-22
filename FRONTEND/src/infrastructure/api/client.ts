import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { LocalStorageAdapter } from '../storage/localStorage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

class ApiClient {
  private client: AxiosInstance

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    })

    this.setupInterceptors()
  }

  private setupInterceptors(): void {
    // Request interceptor - add auth token
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = LocalStorageAdapter.getToken()
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response interceptor - handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          LocalStorageAdapter.removeToken()
          window.location.href = '/login'
        }
        return Promise.reject(this.handleError(error))
      }
    )
  }

  private handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ message?: string; detail?: string }>
      
      if (axiosError.response) {
        const message = axiosError.response.data?.message || 
                       axiosError.response.data?.detail || 
                       'Ocorreu um erro ao processar sua solicitação'
        return new Error(message)
      }

      if (axiosError.request) {
        return new Error('Não foi possível conectar ao servidor. Verifique sua conexão.')
      }
    }

    if (error instanceof Error) {
      return error
    }

    return new Error('Ocorreu um erro inesperado')
  }

  getInstance(): AxiosInstance {
    return this.client
  }
}

export const apiClient = new ApiClient().getInstance()
