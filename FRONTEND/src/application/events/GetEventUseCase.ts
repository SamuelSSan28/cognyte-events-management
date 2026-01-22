import { IEventRepository } from '@/domain/repositories/IEventRepository'
import { Event } from '@/domain/entities/Event'

export class GetEventUseCase {
  constructor(private eventRepository: IEventRepository) {}

  async execute(id: number): Promise<Event | null> {
    return this.eventRepository.findById(id)
  }
}
