import { EventStatus } from '@/shared/types'

export type DateFilter = 'all' | 'today' | 'week' | 'month' | 'upcoming'

export interface EventFilters {
  status?: EventStatus
  minPrice?: number
  maxPrice?: number
  search?: string
  dateFilter?: DateFilter
}

export interface FilterState {
  status: EventStatus | 'all'
  search: string
  dateFilter: DateFilter
}

export function getDateFilterLabel(dateFilter: DateFilter): string {
  switch (dateFilter) {
    case 'today':
      return 'Hoje'
    case 'week':
      return 'Esta semana'
    case 'month':
      return 'Este mês'
    case 'upcoming':
      return 'Próximos'
    default:
      return 'Período'
  }
}

export function hasActiveFilters(state: FilterState): boolean {
  return state.status !== 'all' || state.search !== '' || state.dateFilter !== 'all'
}

export function buildFiltersFromState(state: FilterState): EventFilters {
  return {
    status: state.status === 'all' ? undefined : state.status,
    search: state.search || undefined,
    dateFilter: state.dateFilter !== 'all' ? state.dateFilter : undefined,
  }
}
