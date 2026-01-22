import { EventStatus } from '../types'

export const EVENT_STATUSES: EventStatus[] = ['STARTED', 'PAUSED', 'COMPLETED']

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  STARTED: 'Iniciado',
  PAUSED: 'Pausado',
  COMPLETED: 'Finalizado',
}
