import { IEventRepository } from '@/domain/repositories/IEventRepository'

export class DeleteEventUseCase {
  constructor(private eventRepository: IEventRepository) {}

  async execute(id: number): Promise<void> {
    return this.eventRepository.delete(id)
  }
}
