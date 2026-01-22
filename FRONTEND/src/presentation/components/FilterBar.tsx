import { useState, useEffect } from 'react'
import { Input } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { EVENT_STATUSES, EVENT_STATUS_LABELS } from '@/shared/constants/eventStatus'
import { EventStatus } from '@/shared/types'
import { Search, Filter, X } from 'lucide-react'
import { Button } from './ui/button'
import { Label } from './ui/label'
import { FilterModal } from './FilterModal'
import { FilterState, hasActiveFilters, buildFiltersFromState, DateFilter } from '@/shared/utils/filter'

interface FilterBarProps {
  onFilter: (filters: {
    status?: EventStatus
    minPrice?: number
    maxPrice?: number
    search?: string
    dateFilter?: string
  }) => void
  onClear: () => void
}

export function FilterBar({ onFilter, onClear }: FilterBarProps) {
  const [filterState, setFilterState] = useState<FilterState>({
    status: 'all',
    search: '',
    dateFilter: 'all',
  })
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false)
  const activeFilters = hasActiveFilters(filterState)

  useEffect(() => {
    onFilter(buildFiltersFromState(filterState))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterState])

  const handleSearchChange = (value: string) => {
    setFilterState((prev) => ({ ...prev, search: value }))
  }

  const handleStatusChange = (value: string) => {
    setFilterState((prev) => ({ ...prev, status: value as EventStatus | 'all' }))
  }

  const handleDateChange = (value: string) => {
    setFilterState((prev) => ({ ...prev, dateFilter: value as DateFilter }))
  }

  const handleClear = () => {
    setFilterState({ status: 'all', search: '', dateFilter: 'all' })
    onClear()
  }

  return (
    <>
      {/* Desktop View */}
      <div className="hidden md:block space-y-3">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Label className="text-sm font-medium">Filtros</Label>
          {activeFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-7 px-2 text-xs"
            >
              <X className="h-3 w-3 mr-1" />
              Limpar
            </Button>
          )}
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título ou descrição..."
              value={filterState.search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Label htmlFor="status-filter" className="text-xs text-muted-foreground whitespace-nowrap">
              Status:
            </Label>
            <Select value={filterState.status} onValueChange={handleStatusChange}>
              <SelectTrigger id="status-filter" className="w-[140px]">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                {EVENT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {EVENT_STATUS_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="date-filter" className="text-xs text-muted-foreground whitespace-nowrap">
              Período:
            </Label>
            <Select value={filterState.dateFilter} onValueChange={handleDateChange}>
              <SelectTrigger id="date-filter" className="w-[150px]">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os períodos</SelectItem>
                <SelectItem value="today">Hoje</SelectItem>
                <SelectItem value="week">Esta semana</SelectItem>
                <SelectItem value="month">Este mês</SelectItem>
                <SelectItem value="upcoming">Próximos eventos</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Mobile View */}
      <div className="md:hidden space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Label className="text-sm font-medium">Filtros</Label>
            {activeFilters && (
              <span className="h-2 w-2 rounded-full bg-primary" />
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsFilterModalOpen(true)}
            className="gap-2"
          >
            <Filter className="h-4 w-4" />
            {activeFilters ? 'Filtros Ativos' : 'Filtrar'}
          </Button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar eventos..."
            value={filterState.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <FilterModal
        open={isFilterModalOpen}
        onOpenChange={setIsFilterModalOpen}
        onFilter={onFilter}
        onClear={handleClear}
        initialFilters={filterState}
      />
    </>
  )
}
