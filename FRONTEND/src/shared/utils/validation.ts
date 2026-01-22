import { z } from 'zod'

const participantSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(1, 'Nome é obrigatório'),
  email: z.string().email('Email inválido'),
})

const eventSchemaBase = z.object({
  title: z.string().min(1, 'Título é obrigatório').max(200, 'Título muito longo'),
  description: z.string().optional(),
  startDate: z.string().datetime('Data de início inválida'),
  endDate: z.string().datetime('Data de fim inválida'),
  price: z.number().min(0, 'Preço deve ser maior ou igual a zero'),
  status: z.enum(['STARTED', 'PAUSED', 'COMPLETED'], {
    errorMap: () => ({ message: 'Status inválido' }),
  }),
  location: z.string().optional(),
  participants: z.array(participantSchema).optional(),
})

// Schema for events from API (with ID)
export const eventSchema = eventSchemaBase.extend({
  id: z.number().int().positive('ID deve ser um número positivo'),
}).refine((data) => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return end > start
}, {
  message: 'Data de fim deve ser posterior à data de início',
  path: ['endDate'],
})

// Schema for creating events (without ID, server generates it)
export const createEventSchema = eventSchemaBase.refine((data) => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return end > start
}, {
  message: 'Data de fim deve ser posterior à data de início',
  path: ['endDate'],
})
export const updateEventSchema = eventSchemaBase.partial().refine((data) => {
  if (data.startDate && data.endDate) {
    const start = new Date(data.startDate)
    const end = new Date(data.endDate)
    return end > start
  }
  return true
}, {
  message: 'Data de fim deve ser posterior à data de início',
  path: ['endDate'],
})

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
})

// Schema para formulários HTML que usam datetime-local (formato do input)
export const eventFormSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório').max(200, 'Título muito longo'),
  description: z.string().optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Data de início inválida'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Data de fim inválida'),
  price: z.number().min(0, 'Preço deve ser maior ou igual a zero'),
  status: z.enum(['STARTED', 'PAUSED', 'COMPLETED'], {
    errorMap: () => ({ message: 'Status inválido' }),
  }),
  location: z.string().optional(),
  participants: z.array(z.object({
    id: z.number().optional(),
    name: z.string().min(1, 'Nome é obrigatório'),
    email: z.string().email('Email inválido'),
  })).optional(),
}).refine((data) => {
  const start = new Date(data.startDate)
  const end = new Date(data.endDate)
  return end > start
}, {
  message: 'Data de fim deve ser posterior à data de início',
  path: ['endDate'],
})

export type EventFormData = z.infer<typeof createEventSchema> // Use createEventSchema (without id) for forms
export type EventFormInputData = z.infer<typeof eventFormSchema> // Para inputs HTML datetime-local
export type CreateEventFormData = z.infer<typeof createEventSchema>
export type UpdateEventFormData = z.infer<typeof updateEventSchema>
export type LoginFormData = z.infer<typeof loginSchema>
