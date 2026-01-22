import { Event } from '../entities/Event'
import { EventData } from '@/shared/types'

export interface IEventRepository {
  findAll(): Promise<Event[]>
  findById(id: number): Promise<Event | null>
  create(data: Omit<EventData, 'id'>): Promise<Event>
  update(id: number, data: Partial<Omit<EventData, 'id'>>): Promise<Event>
  delete(id: number): Promise<void>
}
