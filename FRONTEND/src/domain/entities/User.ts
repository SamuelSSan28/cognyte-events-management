import { User as UserData } from '@/shared/types'

export class User {
  private constructor(
    public readonly id: number,
    public readonly email: string,
    public readonly name: string
  ) {}

  static create(data: UserData): User {
    return new User(data.id, data.email, data.name)
  }

  toData(): UserData {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
    }
  }
}
