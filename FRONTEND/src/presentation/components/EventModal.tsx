import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'
import { EventForm } from './EventForm'
import { EventFormData } from '@/shared/utils/validation'

interface EventModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: EventFormData
  onSubmit: (data: EventFormData) => void | Promise<void>
  isLoading?: boolean
  title?: string
}

export function EventModal({
  open,
  onOpenChange,
  initialData,
  onSubmit,
  isLoading,
  title,
}: EventModalProps) {
  const handleSubmit = async (data: EventFormData) => {
    await onSubmit(data)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="px-5 pt-4 pb-3 border-b">
          <DialogTitle className="text-lg font-semibold">
            {title || (initialData ? 'Editar Evento' : 'Novo Evento')}
          </DialogTitle>
        </DialogHeader>
        <div className="px-5 py-4">
          <EventForm
            initialData={initialData}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
