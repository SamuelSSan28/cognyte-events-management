import { useState, useCallback } from 'react'
import { Event } from '@/domain/entities/Event'
import { CreateEventUseCase } from '@/application/events/CreateEventUseCase'
import { UpdateEventUseCase } from '@/application/events/UpdateEventUseCase'
import { DeleteEventUseCase } from '@/application/events/DeleteEventUseCase'
import { ListEventsUseCase, ListEventsFilters } from '@/application/events/ListEventsUseCase'
import { GetEventUseCase } from '@/application/events/GetEventUseCase'
import { EventRepository } from '@/infrastructure/api/eventRepository'
import { useEventContext } from '../contexts/EventContext'
import { EventFormData } from '@/shared/utils/validation'
import { transformEventFormData, transformEventUpdateData } from '@/shared/utils/eventUtils'

const eventRepository = new EventRepository()
const createEventUseCase = new CreateEventUseCase(eventRepository)
const updateEventUseCase = new UpdateEventUseCase(eventRepository)
const deleteEventUseCase = new DeleteEventUseCase(eventRepository)
const listEventsUseCase = new ListEventsUseCase(eventRepository)
const getEventUseCase = new GetEventUseCase(eventRepository)

export function useEvents() {
  const {
    events,
    isLoading,
    error,
    addEvent,
    updateEvent,
    removeEvent,
    setError,
    clearError,
    setEvents,
  } = useEventContext()

  const [isOperationLoading, setIsOperationLoading] = useState(false)

  const loadEvents = useCallback(
    async (filters?: ListEventsFilters) => {
      setIsOperationLoading(true)
      setError(null)
      try {
        const loadedEvents = await listEventsUseCase.execute(filters)
        setEvents(loadedEvents)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao carregar eventos'
        setError(message)
      } finally {
        setIsOperationLoading(false)
      }
    },
    [setEvents, setError]
  )

  const createEvent = useCallback(
    async (data: EventFormData): Promise<Event> => {
      setIsOperationLoading(true)
      setError(null)
      try {
        const transformedData = transformEventFormData(data)
        // Optimistic update
        const tempEvent = Event.create({
          id: Date.now(), // Temporary ID
          ...transformedData,
        })
        addEvent(tempEvent)

        const event = await createEventUseCase.execute(transformedData)
        
        // Replace temporary event with real one
        removeEvent(tempEvent.id)
        addEvent(event)

        return event
      } catch (err) {
        // Rollback optimistic update
        const tempEvent = events.find((e) => e.id > 1000000) // Temporary IDs are large
        if (tempEvent) {
          removeEvent(tempEvent.id)
        }
        const message = err instanceof Error ? err.message : 'Erro ao criar evento'
        setError(message)
        throw err
      } finally {
        setIsOperationLoading(false)
      }
    },
    [events, addEvent, removeEvent, setError]
  )

  const updateEventById = useCallback(
    async (id: number, data: EventFormData): Promise<Event> => {
      setIsOperationLoading(true)
      setError(null)
      try {
        const existingEvent = events.find((e) => e.id === id)
        if (!existingEvent) {
          throw new Error('Evento não encontrado')
        }

        const transformedData = transformEventUpdateData(data)
        // Optimistic update
        const optimisticEvent = existingEvent.update(transformedData)
        updateEvent(optimisticEvent)

        const event = await updateEventUseCase.execute(id, transformedData)
        updateEvent(event)

        return event
      } catch (err) {
        // Rollback optimistic update
        const originalEvent = await getEventUseCase.execute(id)
        if (originalEvent) {
          updateEvent(originalEvent)
        }
        const message = err instanceof Error ? err.message : 'Erro ao atualizar evento'
        setError(message)
        throw err
      } finally {
        setIsOperationLoading(false)
      }
    },
    [events, updateEvent, setError]
  )

  const deleteEventById = useCallback(
    async (id: number): Promise<void> => {
      setIsOperationLoading(true)
      setError(null)
      try {
        const eventToDelete = events.find((e) => e.id === id)
        if (!eventToDelete) {
          throw new Error('Evento não encontrado')
        }

        // Optimistic update
        removeEvent(id)

        await deleteEventUseCase.execute(id)
      } catch (err) {
        // Rollback optimistic update
        const originalEvent = await getEventUseCase.execute(id)
        if (originalEvent) {
          addEvent(originalEvent)
        }
        const message = err instanceof Error ? err.message : 'Erro ao deletar evento'
        setError(message)
        throw err
      } finally {
        setIsOperationLoading(false)
      }
    },
    [events, addEvent, removeEvent, setError]
  )

  const getEvent = useCallback(
    async (id: number): Promise<Event | null> => {
      setIsOperationLoading(true)
      setError(null)
      try {
        const event = await getEventUseCase.execute(id)
        if (event) {
          const existing = events.find((e) => e.id === id)
          if (!existing) {
            addEvent(event)
          } else {
            updateEvent(event)
          }
        }
        return event
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao buscar evento'
        setError(message)
        return null
      } finally {
        setIsOperationLoading(false)
      }
    },
    [events, addEvent, updateEvent, setError]
  )

  return {
    events,
    isLoading: isLoading || isOperationLoading,
    error,
    loadEvents,
    createEvent,
    updateEvent: updateEventById,
    deleteEvent: deleteEventById,
    getEvent,
    clearError,
  }
}
