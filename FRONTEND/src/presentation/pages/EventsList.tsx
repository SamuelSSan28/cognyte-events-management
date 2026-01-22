import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEvents } from '../hooks/useEvents'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../components/ui/button'
import { EventTable } from '../components/EventTable'
import { EventCard } from '../components/EventCard'
import { EventTableSkeleton } from '../components/EventTableSkeleton'
import { EventCardSkeleton } from '../components/EventCardSkeleton'
import { FilterBar } from '../components/FilterBar'
import { EmptyState } from '../components/EmptyState'
import { EventModal } from '../components/EventModal'
import { Plus, LogOut, ArrowUpDown, LayoutGrid, List, Calendar, ChevronDown } from 'lucide-react'
import { EventStatus } from '@/shared/types'
import { useToast } from '../components/ui/use-toast'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
import { Label } from '../components/ui/label'
import { EventFormData } from '@/shared/utils/validation'
import { Card, CardContent } from '../components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '../components/ui/avatar'
import { filterAndSortEvents, countEventsByStatus, transformEventFormData, eventToFormData, SortBy, SortOrder } from '@/shared/utils/eventUtils'
import { getUserInitials } from '@/shared/utils/userUtils'
import { EventFilters } from '@/shared/utils/filter'
import { Event } from '@/domain/entities/Event'

export default function EventsList() {
  const navigate = useNavigate()
  const { logout, user } = useAuth()
  const { events, isLoading, error, loadEvents, createEvent, updateEvent, deleteEvent, clearError } = useEvents()
  const { toast } = useToast()
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [sortBy, setSortBy] = useState<SortBy>('date')
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc')
  const [filters, setFilters] = useState<EventFilters>({})
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    loadEvents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Show error as toast instead of ErrorAlert
  useEffect(() => {
    if (error) {
      toast({
        title: 'Erro',
        description: error,
        variant: 'destructive',
      })
      clearError()
    }
  }, [error, toast, clearError])

  const handleFilter = (newFilters: {
    status?: EventStatus
    minPrice?: number
    maxPrice?: number
    search?: string
    dateFilter?: string
  }) => {
    setFilters(newFilters as EventFilters)
  }

  const handleClearFilters = () => {
    setFilters({})
    loadEvents()
  }

  const handleViewDetails = (id: number) => {
    navigate(`/events/${id}`)
  }

  const handleEdit = (id: number) => {
    const event = events.find((e) => e.id === id)
    if (event) {
      setEditingEvent(event)
      setIsEditModalOpen(true)
    }
  }

  const handleCreate = () => {
    setIsCreateModalOpen(true)
  }

  const handleCreateSubmit = async (data: EventFormData) => {
    setIsCreating(true)
    try {
      const eventData = transformEventFormData(data)
      await createEvent(eventData)
      toast({
        title: 'Evento criado',
        description: 'O evento foi criado com sucesso.',
      })
      setIsCreateModalOpen(false)
      loadEvents()
    } catch (err) {
      toast({
        title: 'Erro ao criar evento',
        description: err instanceof Error ? err.message : 'Ocorreu um erro',
        variant: 'destructive',
      })
    } finally {
      setIsCreating(false)
    }
  }

  const handleUpdateSubmit = async (data: EventFormData) => {
    if (!editingEvent) return

    setIsUpdating(true)
    try {
      await updateEvent(editingEvent.id, data)
      toast({
        title: 'Evento atualizado',
        description: 'O evento foi atualizado com sucesso.',
      })
      setIsEditModalOpen(false)
      setEditingEvent(null)
      loadEvents()
    } catch (err) {
      toast({
        title: 'Erro ao atualizar evento',
        description: err instanceof Error ? err.message : 'Ocorreu um erro',
        variant: 'destructive',
      })
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este evento?')) {
      return
    }

    try {
      await deleteEvent(id)
      toast({
        title: 'Evento excluído',
        description: 'O evento foi excluído com sucesso.',
      })
      loadEvents()
    } catch (err) {
      toast({
        title: 'Erro ao excluir evento',
        description: err instanceof Error ? err.message : 'Ocorreu um erro',
        variant: 'destructive',
      })
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const filteredAndSortedEvents = useMemo(() => {
    return filterAndSortEvents(events, filters, sortBy, sortOrder)
  }, [events, filters, sortBy, sortOrder])

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Calendar className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold tracking-tight">EventHub</span>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              onClick={handleCreate}
              className="hidden sm:flex"
            >
              <Plus className="h-4 w-4 mr-2" />
              Novo Evento
            </Button>
            <Button 
              onClick={handleCreate}
              size="icon"
              className="sm:hidden"
            >
              <Plus className="h-4 w-4" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                      {user ? getUserInitials(user.name) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline-block text-sm font-medium">
                    {user?.name}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 lg:px-8">
        {/* Page Title & Stats */}
        <div className="mb-8">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl font-bold tracking-tight">Meus Eventos</h1>
            <p className="text-muted-foreground">
              Gerencie e acompanhe todos os seus eventos em um só lugar
            </p>
          </div>
          
          {/* Stats Cards */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-none shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total de Eventos</p>
                    <p className="text-2xl font-bold">{events.length}</p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Iniciados</p>
                    <p className="text-2xl font-bold">
                      {countEventsByStatus(events, 'STARTED')}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10">
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Pausados</p>
                    <p className="text-2xl font-bold">
                      {countEventsByStatus(events, 'PAUSED')}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/10">
                    <div className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-none shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Finalizados</p>
                    <p className="text-2xl font-bold">
                      {countEventsByStatus(events, 'COMPLETED')}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-4 border-none shadow-sm">
          <CardContent className="p-4">
            <FilterBar onFilter={handleFilter} onClear={handleClearFilters} />
          </CardContent>
        </Card>

        {/* Sort & View Controls */}
        <Card className="mb-6 border-none shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              {/* Sort Controls */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Label htmlFor="sort-by" className="text-sm font-medium whitespace-nowrap">
                  Ordenar por:
                </Label>
                <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                  <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortBy)}>
                    <SelectTrigger id="sort-by" className="w-full sm:w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">Data</SelectItem>
                      <SelectItem value="price">Preço</SelectItem>
                      <SelectItem value="title">Título</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    title={sortOrder === 'asc' ? 'Crescente (A-Z, Menor-Maior)' : 'Decrescente (Z-A, Maior-Menor)'}
                    className="shrink-0"
                  >
                    <ArrowUpDown className={`h-4 w-4 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} />
                  </Button>
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Label className="text-sm font-medium whitespace-nowrap">
                  Visualização:
                </Label>
                <div className="flex items-center rounded-lg border bg-background p-1 flex-1 sm:flex-initial justify-center sm:justify-start">
                  <Button
                    variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('table')}
                    className="h-8 px-3 flex-1 sm:flex-initial"
                    title="Visualização em tabela"
                  >
                    <List className="h-4 w-4 mr-2" />
                    <span className="text-xs sm:hidden">Tabela</span>
                  </Button>
                  <Button
                    variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className="h-8 px-3 flex-1 sm:flex-initial"
                    title="Visualização em grade"
                  >
                    <LayoutGrid className="h-4 w-4 mr-2" />
                    <span className="text-xs sm:hidden">Grade</span>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Events List */}
        <Card className="border-none shadow-sm">
          <CardContent className="p-0">
            {isLoading ? (
              viewMode === 'table' ? (
                <div className="overflow-hidden rounded-lg">
                  <EventTableSkeleton />
                </div>
              ) : (
                <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-fr">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <EventCardSkeleton key={i} />
                  ))}
                </div>
              )
            ) : filteredAndSortedEvents.length === 0 ? (
              <div className="py-16">
                <EmptyState message="Nenhum evento encontrado. Crie seu primeiro evento!" />
              </div>
            ) : viewMode === 'table' ? (
              <div className="overflow-hidden rounded-lg">
                <EventTable
                  events={filteredAndSortedEvents}
                  onViewDetails={handleViewDetails}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              </div>
            ) : (
              <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 auto-rows-fr">
                {filteredAndSortedEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onViewDetails={handleViewDetails}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Results Count */}
        {!isLoading && filteredAndSortedEvents.length > 0 && (
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Exibindo {filteredAndSortedEvents.length} de {events.length} evento{events.length !== 1 ? 's' : ''}
          </p>
        )}
      </main>

      {/* Modals */}
      <EventModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSubmit={handleCreateSubmit}
        isLoading={isCreating}
        title="Novo Evento"
      />

      {editingEvent && (
        <EventModal
          open={isEditModalOpen}
          onOpenChange={(open) => {
            setIsEditModalOpen(open)
            if (!open) setEditingEvent(null)
          }}
          initialData={eventToFormData(editingEvent)}
          onSubmit={handleUpdateSubmit}
          isLoading={isUpdating}
          title="Editar Evento"
        />
      )}
    </div>
  )
}
