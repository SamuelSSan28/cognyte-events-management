import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEvents } from '../hooks/useEvents'
import { EventForm } from '../components/EventForm'
import { EventFormData } from '@/shared/utils/validation'
import { useToast } from '../components/ui/use-toast'
import { Button } from '../components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default function CreateEvent() {
  const navigate = useNavigate()
  const { createEvent } = useEvents()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (data: EventFormData) => {
    setIsLoading(true)
    try {
      await createEvent(data)
      toast({
        title: 'Evento criado',
        description: 'O evento foi criado com sucesso.',
      })
      navigate('/events')
    } catch (err) {
      toast({
        title: 'Erro ao criar evento',
        description: err instanceof Error ? err.message : 'Ocorreu um erro',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/events')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>
        <h1 className="text-3xl font-bold">Novo Evento</h1>
      </div>

      <EventForm onSubmit={handleSubmit} isLoading={isLoading} />
    </div>
  )
}
