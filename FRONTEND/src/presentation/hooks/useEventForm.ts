import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { eventSchema, EventFormData } from '@/shared/utils/validation'
import { EventData } from '@/shared/types'
import { format } from 'date-fns'

export function useEventForm(initialData?: EventData) {
  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          startDate: initialData.startDate,
          endDate: initialData.endDate,
          price: initialData.price,
          status: initialData.status,
        }
      : {
          title: '',
          startDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
          endDate: format(new Date(Date.now() + 3600000), "yyyy-MM-dd'T'HH:mm"),
          price: 0,
          status: 'STARTED' as const,
        },
  })

  return form
}
