import { z } from 'zod'
import axios from 'axios'
import { IEventRepository } from '@/domain/repositories/IEventRepository'
import { Event } from '@/domain/entities/Event'
import { EventData } from '@/shared/types'
import { apiClient } from './client'
import { eventSchema, createEventSchema, updateEventSchema } from '@/shared/utils/validation'

export class EventRepository implements IEventRepository {
  async findAll(): Promise<Event[]> {
    try {
      const response = await apiClient.get<EventData[]>('/events')
      const events = response.data

      // Validate API response
      const validatedEvents = events.map((event) => {
        // Ensure id is present and is a number
        if (!event.id || typeof event.id !== 'number') {
          console.error('Event without valid ID:', event)
          throw new Error(`Evento sem ID válido: ${JSON.stringify(event)}`)
        }
        const validated = eventSchema.parse(event)
        return Event.create(validated as EventData)
      })

      return validatedEvents
    } catch (error) {
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Erro ao buscar eventos')
    }
  }

  async findById(id: number): Promise<Event | null> {
    try {
      const response = await apiClient.get<EventData>(`/events/${id}`)
      const eventData = response.data

      // Ensure id is present and matches
      if (!eventData.id || typeof eventData.id !== 'number') {
        console.error('Event data without valid ID:', eventData)
        throw new Error(`Evento sem ID válido: ${JSON.stringify(eventData)}`)
      }
      if (eventData.id !== id) {
        console.warn(`ID mismatch: requested ${id}, got ${eventData.id}`)
      }

      // Validate API response
      const validated = eventSchema.parse(eventData)
      return Event.create(validated as EventData)
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null
      }
      if (error instanceof Error) {
        throw error
      }
      throw new Error('Erro ao buscar evento')
    }
  }

  async create(data: Omit<EventData, 'id'>): Promise<Event> {
    try {
      // Validate before sending (without ID)
      const validated = createEventSchema.parse(data)

      const response = await apiClient.post<EventData>('/events', validated)
      const eventData = response.data

      // Validate response
      const validatedResponse = eventSchema.parse(eventData)
      // Ensure participants have IDs
      const eventDataWithIds: EventData = {
        ...validatedResponse,
        participants: validatedResponse.participants?.map((p, index) => ({
          ...p,
          id: p.id ?? Date.now() + index,
        })),
      }
      return Event.create(eventDataWithIds)
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(error.errors[0].message)
      }
      throw new Error('Erro ao criar evento')
    }
  }

  async update(id: number, data: Partial<Omit<EventData, 'id'>>): Promise<Event> {
    try {
      // Validate partial data
      const validated = updateEventSchema.parse(data)

      const response = await apiClient.patch<EventData>(`/events/${id}`, validated)
      const eventData = response.data

      // Validate response
      const validatedResponse = eventSchema.parse(eventData)
      // Ensure participants have IDs
      const eventDataWithIds: EventData = {
        ...validatedResponse,
        participants: validatedResponse.participants?.map((p, index) => ({
          ...p,
          id: p.id ?? Date.now() + index,
        })),
      }
      return Event.create(eventDataWithIds)
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(error.errors[0].message)
      }
      throw new Error('Erro ao atualizar evento')
    }
  }

  async delete(id: number): Promise<void> {
    try {
      await apiClient.delete(`/events/${id}`)
    } catch (error) {
      throw new Error('Erro ao deletar evento')
    }
  }
}
