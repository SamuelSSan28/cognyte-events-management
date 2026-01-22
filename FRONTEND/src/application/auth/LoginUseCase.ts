import { IAuthRepository } from '@/domain/repositories/IAuthRepository'
import { LoginCredentials, AuthResponse } from '@/shared/types'

export class LoginUseCase {
  constructor(private authRepository: IAuthRepository) {}

  async execute(credentials: LoginCredentials): Promise<AuthResponse> {
    return this.authRepository.login(credentials)
  }
}
