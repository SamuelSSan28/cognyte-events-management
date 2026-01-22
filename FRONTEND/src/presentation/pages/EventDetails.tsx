import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEvents } from '../hooks/useEvents'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { EventDetailsSkeleton } from '../components/EventDetailsSkeleton'
import { ArrowLeft, Edit, Trash2, User, Mail, MapPin, Calendar, Clock, DollarSign, Tag } from 'lucide-react'
import { useToast } from '../components/ui/use-toast'
import { EventModal } from '../components/EventModal'
import { EventFormData } from '@/shared/utils/validation'
import { Event } from '@/domain/entities/Event'
import { formatDateFullLong, formatTimeWithPrefix, formatPrice, getStatusBackgroundColor, getStatusLabel } from '@/shared/utils/format'
import { eventToFormData } from '@/shared/utils/eventUtils'

export default function EventDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { events, getEvent, updateEvent, deleteEvent, isLoading } = useEvents()
  const { toast } = useToast()
  const [event, setEvent] = useState<Event | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    const loadEvent = async () => {
      if (!id || id === 'undefined' || id === 'null') {
        toast({
          title: 'ID inválido',
          description: 'O ID do evento é inválido.',
          variant: 'destructive',
        })
        navigate('/events')
        return
      }

      const eventId = Number(id)
      if (isNaN(eventId) || eventId <= 0) {
        toast({
          title: 'ID inválido',
          description: 'O ID do evento deve ser um número válido.',
          variant: 'destructive',
        })
        navigate('/events')
        return
      }

      // First check if event is already in the list
      const foundEvent = events.find((e) => e.id === eventId)
      if (foundEvent) {
        setEvent(foundEvent)
        return
      }

      // If not in list, fetch from API
      try {
        const loadedEvent = await getEvent(eventId)
        if (!loadedEvent) {
          toast({
            title: 'Evento não encontrado',
            description: 'O evento solicitado não foi encontrado.',
            variant: 'destructive',
          })
          navigate('/events')
          return
        }
        setEvent(loadedEvent)
      } catch (err) {
        toast({
          title: 'Erro ao carregar evento',
          description: err instanceof Error ? err.message : 'Ocorreu um erro',
          variant: 'destructive',
        })
        navigate('/events')
      }
    }

    loadEvent()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  // Update event when it changes in the list (e.g., after edit)
  useEffect(() => {
    if (id) {
      const eventId = Number(id)
      if (!isNaN(eventId) && eventId > 0) {
        const foundEvent = events.find((e) => e.id === eventId)
        if (foundEvent && (!event || foundEvent.id !== event.id)) {
          setEvent(foundEvent)
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, id])

  const handleEdit = () => {
    setIsEditModalOpen(true)
  }

  const handleDelete = async () => {
    if (!id || !confirm('Tem certeza que deseja excluir este evento?')) {
      return
    }

    setIsDeleting(true)
    try {
      await deleteEvent(Number(id))
      toast({
        title: 'Evento excluído',
        description: 'O evento foi excluído com sucesso.',
      })
      navigate('/events')
    } catch (err) {
      toast({
        title: 'Erro ao excluir evento',
        description: err instanceof Error ? err.message : 'Ocorreu um erro',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleUpdate = async (data: EventFormData) => {
    if (!id) return

    setIsUpdating(true)
    try {
      await updateEvent(Number(id), data)
      toast({
        title: 'Evento atualizado',
        description: 'O evento foi atualizado com sucesso.',
      })
      setIsEditModalOpen(false)
      // Reload event
      const updatedEvent = await getEvent(Number(id))
      setEvent(updatedEvent)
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

  if (isLoading) {
    return <EventDetailsSkeleton />
  }

  if (!event) {
    return (
      <div className="container mx-auto p-4 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate('/events')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-3xl font-bold">Detalhes do Evento</h1>
        </div>
        <div className="flex items-center justify-center py-16">
          <div className="text-center space-y-2">
            <p className="text-muted-foreground">Evento não encontrado</p>
            <Button variant="outline" onClick={() => navigate('/events')}>
              Voltar para lista de eventos
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const initialFormData = eventToFormData(event)

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate('/events')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
          <h1 className="text-3xl font-bold">{event.title}</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
            <Trash2 className="h-4 w-4 mr-2" />
            {isDeleting ? 'Excluindo...' : 'Excluir'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle>Informações do Evento</CardTitle>
              <Badge className={`${getStatusBackgroundColor(event.status)} text-white`}>
                {getStatusLabel(event.status)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {event.description && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">Descrição</h3>
                </div>
                <p className="text-muted-foreground leading-relaxed">{event.description}</p>
              </div>
            )}
            
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold">Data e Hora</h3>
              </div>
              <div className="space-y-2 pl-6">
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Início</p>
                    <p className="text-base">
                      {formatDateFullLong(event.startDate)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatTimeWithPrefix(event.startDate)}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Fim</p>
                    <p className="text-base">
                      {formatDateFullLong(event.endDate)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatTimeWithPrefix(event.endDate)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {event.location && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <h3 className="font-semibold">Local</h3>
                </div>
                <p className="text-base pl-6">{event.location}</p>
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold">Preço</h3>
              </div>
              <p className={`text-3xl font-bold pl-6 ${event.priceValue === 0 ? 'text-green-600' : ''}`}>
                {formatPrice(event.priceValue)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Participantes ({event.participants.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {event.participants.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                Nenhum participante cadastrado
              </p>
            ) : (
              <div className="space-y-3">
                {event.participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center gap-3 p-3 border rounded-lg"
                  >
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{participant.name}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {participant.email}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <EventModal
        open={isEditModalOpen}
        onOpenChange={setIsEditModalOpen}
        initialData={initialFormData}
        onSubmit={handleUpdate}
        isLoading={isUpdating}
        title="Editar Evento"
      />
    </div>
  )
}
