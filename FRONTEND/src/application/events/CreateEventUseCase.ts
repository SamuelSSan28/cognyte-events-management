import { IEventRepository } from '@/domain/repositories/IEventRepository'
import { Event } from '@/domain/entities/Event'
import { EventData } from '@/shared/types'

export class CreateEventUseCase {
  constructor(private eventRepository: IEventRepository) {}

  async execute(data: Omit<EventData, 'id'>): Promise<Event> {
    // Domain validation is handled by Event.create() and value objects
    return this.eventRepository.create(data)
  }
}
