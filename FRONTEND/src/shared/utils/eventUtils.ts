import { Event } from '@/domain/entities/Event'
import { EventStatus, EventData } from '@/shared/types'
import { EventFilters } from './filter'

export type SortBy = 'date' | 'price' | 'title'
export type SortOrder = 'asc' | 'desc'

/**
 * Filtra eventos baseado nos filtros fornecidos
 */
export function filterEvents(events: Event[], filters: EventFilters): Event[] {
  return events.filter((event) => {
    if (filters.status && event.status !== filters.status) return false
    if (filters.minPrice !== undefined && event.priceValue < filters.minPrice) return false
    if (filters.maxPrice !== undefined && event.priceValue > filters.maxPrice) return false
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      const matchesTitle = event.title.toLowerCase().includes(searchLower)
      const matchesDescription = event.description?.toLowerCase().includes(searchLower)
      if (!matchesTitle && !matchesDescription) return false
    }
    
    if (filters.dateFilter) {
      if (!matchesDateFilter(event, filters.dateFilter)) return false
    }
    
    return true
  })
}

/**
 * Verifica se um evento corresponde ao filtro de data
 */
function matchesDateFilter(event: Event, dateFilter: string): boolean {
  const now = new Date()
  const eventStart = new Date(event.startDate)
  const eventEnd = new Date(event.endDate)
  
  switch (dateFilter) {
    case 'today': {
      const todayStart = new Date(now)
      todayStart.setHours(0, 0, 0, 0)
      const todayEnd = new Date(now)
      todayEnd.setHours(23, 59, 59, 999)
      return !(eventStart > todayEnd || eventEnd < todayStart)
    }
    case 'week': {
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay())
      weekStart.setHours(0, 0, 0, 0)
      const weekEnd = new Date(weekStart)
      weekEnd.setDate(weekStart.getDate() + 6)
      weekEnd.setHours(23, 59, 59, 999)
      return !(eventStart > weekEnd || eventEnd < weekStart)
    }
    case 'month': {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
      return !(eventStart > monthEnd || eventEnd < monthStart)
    }
    case 'upcoming': {
      return eventStart >= now
    }
    default:
      return true
  }
}

/**
 * Ordena eventos baseado no critério e ordem especificados
 */
export function sortEvents(events: Event[], sortBy: SortBy, sortOrder: SortOrder): Event[] {
  const sorted = [...events].sort((a, b) => {
    let comparison = 0
    
    switch (sortBy) {
      case 'date':
        comparison = new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
        break
      case 'price':
        comparison = a.priceValue - b.priceValue
        break
      case 'title':
        comparison = a.title.localeCompare(b.title)
        break
    }
    
    return sortOrder === 'asc' ? comparison : -comparison
  })
  
  return sorted
}

/**
 * Filtra e ordena eventos
 */
export function filterAndSortEvents(
  events: Event[],
  filters: EventFilters,
  sortBy: SortBy,
  sortOrder: SortOrder
): Event[] {
  const filtered = filterEvents(events, filters)
  return sortEvents(filtered, sortBy, sortOrder)
}

/**
 * Conta eventos por status
 */
export function countEventsByStatus(events: Event[], status: EventStatus): number {
  return events.filter((e) => e.status === status).length
}

/**
 * Transforma dados de formulário para formato de API, garantindo IDs nos participantes
 */
export function transformEventFormData(
  data: import('@/shared/utils/validation').EventFormData,
  generateId: () => number = () => Date.now()
): Omit<EventData, 'id'> {
  return {
    ...data,
    participants: data.participants?.map((p, index) => ({
      ...p,
      id: p.id || generateId() + index,
    })),
  }
}

/**
 * Transforma dados de formulário para atualização parcial
 */
export function transformEventUpdateData(
  data: import('@/shared/utils/validation').EventFormData,
  generateId: () => number = () => Date.now()
): Partial<Omit<EventData, 'id'>> {
  return {
    ...data,
    participants: data.participants?.map((p, index) => ({
      ...p,
      id: p.id || generateId() + index,
    })),
  }
}

/**
 * Converte Event para EventFormData
 */
export function eventToFormData(event: Event): import('@/shared/utils/validation').EventFormData {
  return {
    title: event.title,
    description: event.description || '',
    location: event.location || '',
    startDate: event.startDate,
    endDate: event.endDate,
    price: event.priceValue,
    status: event.status,
    participants: event.participants || [],
  }
}
