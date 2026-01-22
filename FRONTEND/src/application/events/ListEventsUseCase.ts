import { IEventRepository } from '@/domain/repositories/IEventRepository'
import { Event } from '@/domain/entities/Event'

export interface ListEventsFilters {
  status?: string
  minPrice?: number
  maxPrice?: number
  startDate?: string
  endDate?: string
}

export class ListEventsUseCase {
  constructor(private eventRepository: IEventRepository) {}

  async execute(filters?: ListEventsFilters): Promise<Event[]> {
    const events = await this.eventRepository.findAll()

    if (!filters) {
      return events
    }

    return events.filter((event) => {
      if (filters.status && event.status !== filters.status) {
        return false
      }

      if (filters.minPrice !== undefined && event.priceValue < filters.minPrice) {
        return false
      }

      if (filters.maxPrice !== undefined && event.priceValue > filters.maxPrice) {
        return false
      }

      if (filters.startDate) {
        const filterStart = new Date(filters.startDate)
        const eventStart = new Date(event.startDate)
        if (eventStart < filterStart) {
          return false
        }
      }

      if (filters.endDate) {
        const filterEnd = new Date(filters.endDate)
        const eventEnd = new Date(event.endDate)
        if (eventEnd > filterEnd) {
          return false
        }
      }

      return true
    })
  }
}
