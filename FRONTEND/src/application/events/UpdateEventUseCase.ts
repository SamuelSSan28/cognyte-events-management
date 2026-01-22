import { IEventRepository } from '@/domain/repositories/IEventRepository'
import { Event } from '@/domain/entities/Event'
import { EventData } from '@/shared/types'

export class UpdateEventUseCase {
  constructor(private eventRepository: IEventRepository) {}

  async execute(id: number, data: Partial<Omit<EventData, 'id'>>): Promise<Event> {
    // Domain validation is handled by Event.update() and value objects
    return this.eventRepository.update(id, data)
  }
}
