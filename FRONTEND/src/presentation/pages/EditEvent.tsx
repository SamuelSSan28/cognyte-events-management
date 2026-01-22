import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useEvents } from '../hooks/useEvents'
import { EventForm } from '../components/EventForm'
import { EventFormData } from '@/shared/utils/validation'
import { useToast } from '../components/ui/use-toast'
import { Button } from '../components/ui/button'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import { ArrowLeft } from 'lucide-react'
import { eventToFormData } from '@/shared/utils/eventUtils'

export default function EditEvent() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getEvent, updateEvent } = useEvents()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingEvent, setIsLoadingEvent] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [initialData, setInitialData] = useState<EventFormData | undefined>()

  useEffect(() => {
    const loadEvent = async () => {
      if (!id) {
        setError('ID do evento não fornecido')
        setIsLoadingEvent(false)
        return
      }

      try {
        const event = await getEvent(Number(id))
        if (!event) {
          setError('Evento não encontrado')
          return
        }

        setInitialData(eventToFormData(event))
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro ao carregar evento')
      } finally {
        setIsLoadingEvent(false)
      }
    }

    loadEvent()
  }, [id, getEvent])

  const handleSubmit = async (data: EventFormData) => {
    if (!id) return

    setIsLoading(true)
    setError(null)
    try {
      await updateEvent(Number(id), data)
      toast({
        title: 'Evento atualizado',
        description: 'O evento foi atualizado com sucesso.',
      })
      navigate('/events')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ocorreu um erro'
      setError(message)
      toast({
        title: 'Erro ao atualizar evento',
        description: message,
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoadingEvent) {
    return (
      <div className="container mx-auto p-4">
        <LoadingSpinner />
      </div>
    )
  }

  if (error && !initialData) {
    return (
      <div className="container mx-auto p-4 space-y-6">
        <ErrorAlert message={error} />
        <Button variant="outline" onClick={() => navigate('/events')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/events')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <h1 className="text-3xl font-bold">Editar Evento</h1>
      </div>

      {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

      {initialData && (
        <EventForm
          initialData={initialData}
          onSubmit={handleSubmit}
          isLoading={isLoading}
        />
      )}
    </div>
  )
}
