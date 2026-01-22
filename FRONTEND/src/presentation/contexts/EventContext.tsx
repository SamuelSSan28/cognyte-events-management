import { createContext, useContext, useState, ReactNode } from 'react'
import { Event } from '@/domain/entities/Event'
import { ListEventsFilters } from '@/application/events/ListEventsUseCase'

interface EventContextType {
  events: Event[]
  isLoading: boolean
  error: string | null
  loadEvents: (filters?: ListEventsFilters) => Promise<void>
  addEvent: (event: Event) => void
  updateEvent: (event: Event) => void
  removeEvent: (id: number) => void
  setError: (error: string | null) => void
  clearError: () => void
  setEvents: (events: Event[]) => void
}

const EventContext = createContext<EventContextType | undefined>(undefined)

export function EventProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadEvents = async (_filters?: ListEventsFilters) => {
    setIsLoading(true)
    setError(null)
    // This will be implemented by the useEvents hook
  }

  const addEvent = (event: Event) => {
    setEvents((prev) => [...prev, event])
  }

  const updateEvent = (event: Event) => {
    setEvents((prev) => prev.map((e) => (e.id === event.id ? event : e)))
  }

  const removeEvent = (id: number) => {
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }

  const clearError = () => {
    setError(null)
  }

  return (
    <EventContext.Provider
      value={{
        events,
        isLoading,
        error,
        loadEvents,
        addEvent,
        updateEvent,
        removeEvent,
        setError,
        clearError,
        setEvents,
      }}
    >
      {children}
    </EventContext.Provider>
  )
}

export function useEventContext() {
  const context = useContext(EventContext)
  if (context === undefined) {
    throw new Error('useEventContext must be used within an EventProvider')
  }
  return context
}
