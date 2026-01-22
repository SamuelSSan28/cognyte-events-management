import { useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { eventFormSchema, EventFormData, EventFormInputData } from '@/shared/utils/validation'
import { formatDateForInput, getDefaultDateTimeInput, getDefaultEndDateTimeInput } from '@/shared/utils/format'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { EVENT_STATUSES, EVENT_STATUS_LABELS } from '@/shared/constants/eventStatus'
import { EventStatus } from '@/shared/types'
import { Plus, Trash2 } from 'lucide-react'

interface EventFormProps {
  initialData?: EventFormData
  onSubmit: (data: EventFormData) => void | Promise<void>
  isLoading?: boolean
  submitLabel?: string
}

export function EventForm({ initialData, onSubmit, isLoading, submitLabel = 'Salvar' }: EventFormProps) {

  const form = useForm<EventFormInputData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          description: initialData.description || '',
          location: initialData.location || '',
          startDate: formatDateForInput(initialData.startDate),
          endDate: formatDateForInput(initialData.endDate),
          price: initialData.price,
          status: initialData.status,
          participants: initialData.participants || [],
        }
      : {
          title: '',
          description: '',
          location: '',
          startDate: getDefaultDateTimeInput(),
          endDate: getDefaultEndDateTimeInput(),
          price: 0,
          status: 'STARTED',
          participants: [],
        },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'participants',
  })

  const isCompleted = initialData?.status === 'COMPLETED'
  const isDisabled = isCompleted

  // Atualizar formulário quando initialData mudar
  useEffect(() => {
    if (initialData) {
      const formattedStartDate = formatDateForInput(initialData.startDate)
      const formattedEndDate = formatDateForInput(initialData.endDate)
      
      form.reset({
        title: initialData.title,
        description: initialData.description || '',
        location: initialData.location || '',
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        price: initialData.price,
        status: initialData.status,
        participants: initialData.participants || [],
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData])

  const handleSubmit = form.handleSubmit(async (data) => {
    const submitData: EventFormData = {
      ...data,
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
    }
    const finalData = !initialData ? { ...submitData, status: 'STARTED' as EventStatus } : submitData
    await onSubmit(finalData)
  })

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {isCompleted && (
        <div className="rounded-md bg-muted/50 border border-muted p-2.5 mb-3">
          <p className="text-xs text-muted-foreground">
            Este evento está finalizado e não pode ser mais editado.
          </p>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="title" className="text-xs font-medium">Título *</Label>
        <Input
          id="title"
          {...form.register('title')}
          placeholder="Nome do evento"
          className="h-8 text-sm"
          disabled={isDisabled}
        />
        {form.formState.errors.title && (
          <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description" className="text-xs font-medium">Descrição</Label>
        <Textarea
          id="description"
          {...form.register('description')}
          placeholder="Descrição do evento"
          rows={2}
          className="resize-none text-sm"
          disabled={isDisabled}
        />
        {form.formState.errors.description && (
          <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
        )}
      </div>

      <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="location" className="text-xs font-medium">Local</Label>
          <Input
            id="location"
            {...form.register('location')}
            placeholder="Cidade, Estado"
            className="h-8 text-sm"
            disabled={isDisabled}
          />
          {form.formState.errors.location && (
            <p className="text-xs text-destructive">{form.formState.errors.location.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="price" className="text-xs font-medium">Preço *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            {...form.register('price', { valueAsNumber: true })}
            className="h-8 text-sm"
            disabled={isDisabled}
          />
          {form.formState.errors.price && (
            <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="startDate" className="text-xs font-medium">Data de Início *</Label>
          <Input
            id="startDate"
            type="datetime-local"
            {...form.register('startDate')}
            className="h-8 text-sm"
            disabled={isDisabled}
          />
          {form.formState.errors.startDate && (
            <p className="text-xs text-destructive">{form.formState.errors.startDate.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="endDate" className="text-xs font-medium">Data de Fim *</Label>
          <Input
            id="endDate"
            type="datetime-local"
            {...form.register('endDate')}
            className="h-8 text-sm"
            disabled={isDisabled}
          />
          {form.formState.errors.endDate && (
            <p className="text-xs text-destructive">{form.formState.errors.endDate.message}</p>
          )}
        </div>
      </div>

      {initialData && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="status" className="text-xs font-medium">Status *</Label>
            <Select
              value={form.watch('status')}
              onValueChange={(value) => form.setValue('status', value as EventStatus)}
              disabled={isDisabled}
            >
              <SelectTrigger id="status" className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVENT_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {EVENT_STATUS_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.status && (
              <p className="text-xs text-destructive">{form.formState.errors.status.message}</p>
            )}
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium">Participantes</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ name: '', email: '' })}
                className="h-7 text-xs"
                disabled={isDisabled}
              >
                <Plus className="h-3 w-3 mr-1" />
                Adicionar
              </Button>
            </div>

            {fields.length > 0 && (
              <div className="space-y-2 rounded-md border bg-muted/30 p-2.5">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid gap-2 grid-cols-[1fr_1fr_auto] items-end">
                    <div className="space-y-1">
                      <Label htmlFor={`participants.${index}.name`} className="text-xs text-muted-foreground">Nome</Label>
                      <Input
                        id={`participants.${index}.name`}
                        {...form.register(`participants.${index}.name`)}
                        placeholder="Nome"
                        className="h-7 text-xs"
                        disabled={isDisabled}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`participants.${index}.email`} className="text-xs text-muted-foreground">Email</Label>
                      <Input
                        id={`participants.${index}.email`}
                        type="email"
                        {...form.register(`participants.${index}.email`)}
                        placeholder="email@ex.com"
                        className="h-7 text-xs"
                        disabled={isDisabled}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(index)}
                      className="h-7 w-7 p-0"
                      disabled={isDisabled}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {form.formState.errors.participants && (
              <p className="text-xs text-destructive">
                {form.formState.errors.participants.message}
              </p>
            )}
          </div>
        </>
      )}

      <div className="flex justify-end gap-2 pt-3 border-t">
        <Button type="submit" disabled={isLoading || isDisabled} className="h-8 text-sm">
          {isLoading ? 'Salvando...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
