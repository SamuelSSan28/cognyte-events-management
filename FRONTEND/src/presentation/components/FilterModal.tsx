import { useState, useEffect } from 'react'
import { Input } from './ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { EVENT_STATUSES, EVENT_STATUS_LABELS } from '@/shared/constants/eventStatus'
import { EventStatus } from '@/shared/types'
import { Search, X } from 'lucide-react'
import { Button } from './ui/button'
import { Label } from './ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'
import { FilterState, hasActiveFilters, buildFiltersFromState, DateFilter } from '@/shared/utils/filter'

interface FilterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onFilter: (filters: {
    status?: EventStatus
    minPrice?: number
    maxPrice?: number
    search?: string
    dateFilter?: string
  }) => void
  onClear: () => void
  initialFilters?: FilterState
}

export function FilterModal({ 
  open, 
  onOpenChange, 
  onFilter, 
  onClear,
  initialFilters 
}: FilterModalProps) {
  const [filterState, setFilterState] = useState<FilterState>({
    status: 'all',
    search: '',
    dateFilter: 'all',
  })

  useEffect(() => {
    if (initialFilters) {
      setFilterState({
        status: initialFilters.status || 'all',
        search: initialFilters.search || '',
        dateFilter: initialFilters.dateFilter || 'all',
      })
    }
  }, [initialFilters, open])

  const handleApply = () => {
    onFilter(buildFiltersFromState(filterState))
    onOpenChange(false)
  }

  const handleClear = () => {
    setFilterState({ status: 'all', search: '', dateFilter: 'all' })
    onClear()
    onOpenChange(false)
  }

  const activeFilters = hasActiveFilters(filterState)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Filtros</DialogTitle>
          <DialogDescription>
            Use os filtros abaixo para encontrar eventos específicos
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="search-modal">Buscar</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search-modal"
                placeholder="Título ou descrição..."
                value={filterState.search}
                onChange={(e) => setFilterState((prev) => ({ ...prev, search: e.target.value }))}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status-modal">Status</Label>
            <Select value={filterState.status} onValueChange={(value) => setFilterState((prev) => ({ ...prev, status: value as EventStatus | 'all' }))}>
              <SelectTrigger id="status-modal">
                <SelectValue placeholder="Todos os status" />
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

          <div className="space-y-2">
            <Label htmlFor="date-modal">Período</Label>
            <Select value={filterState.dateFilter} onValueChange={(value) => setFilterState((prev) => ({ ...prev, dateFilter: value as DateFilter }))}>
              <SelectTrigger id="date-modal">
                <SelectValue placeholder="Todos os períodos" />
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

        <div className="flex gap-2 justify-end">
          {activeFilters && (
            <Button variant="outline" onClick={handleClear}>
              <X className="h-4 w-4 mr-2" />
              Limpar
            </Button>
          )}
          <Button onClick={handleApply}>
            Aplicar Filtros
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
