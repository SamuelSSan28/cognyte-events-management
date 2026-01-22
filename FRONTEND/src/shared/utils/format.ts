import { format } from 'date-fns'
import ptBR from 'date-fns/locale/pt-BR'
import { EventStatus } from '@/shared/types'
import { EVENT_STATUS_LABELS } from '@/shared/constants/eventStatus'

/**
 * Formata uma data ISO para o formato datetime-local (yyyy-MM-dd'T'HH:mm)
 */
export function formatDateForInput(isoDate: string): string {
  try {
    const date = new Date(isoDate)
    if (isNaN(date.getTime())) {
      return getDefaultDateTimeInput()
    }
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  } catch {
    return getDefaultDateTimeInput()
  }
}

/**
 * Retorna a data/hora atual formatada para input datetime-local
 */
export function getDefaultDateTimeInput(): string {
  return format(new Date(), "yyyy-MM-dd'T'HH:mm")
}

/**
 * Retorna a data/hora atual + 1 hora formatada para input datetime-local
 */
export function getDefaultEndDateTimeInput(): string {
  return format(new Date(Date.now() + 3600000), "yyyy-MM-dd'T'HH:mm")
}

/**
 * Formata uma data ISO para exibição completa em português
 */
export function formatDateFull(isoDate: string): string {
  return format(new Date(isoDate), "d 'de' MMM. 'de' yyyy", { locale: ptBR })
}

/**
 * Formata uma data ISO para exibição de hora
 */
export function formatTime(isoDate: string): string {
  return format(new Date(isoDate), 'HH:mm', { locale: ptBR })
}

/**
 * Formata uma data ISO para exibição de data e hora
 */
export function formatDateTime(isoDate: string): string {
  return format(new Date(isoDate), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })
}

/**
 * Formata um preço numérico para exibição em reais
 */
export function formatPrice(price: number): string {
  if (price === 0) {
    return 'Gratuito'
  }
  return `R$ ${price.toFixed(2).replace('.', ',')}`
}

/**
 * Retorna a variante do Badge baseada no status do evento
 */
export function getStatusVariant(status: EventStatus): 'default' | 'secondary' | 'outline' {
  switch (status) {
    case 'STARTED':
      return 'default'
    case 'PAUSED':
      return 'secondary'
    case 'COMPLETED':
      return 'outline'
    default:
      return 'default'
  }
}

/**
 * Retorna as classes CSS para o status do evento
 */
export function getStatusColorClasses(status: EventStatus): string {
  switch (status) {
    case 'STARTED':
      return 'bg-green-100 text-green-800 border-green-200'
    case 'PAUSED':
      return 'bg-amber-100 text-amber-800 border-amber-200'
    case 'COMPLETED':
      return 'bg-gray-100 text-gray-800 border-gray-200'
    default:
      return ''
  }
}

/**
 * Retorna a cor de fundo do status para cards
 */
export function getStatusBackgroundColor(status: EventStatus): string {
  switch (status) {
    case 'STARTED':
      return 'bg-green-500'
    case 'PAUSED':
      return 'bg-yellow-500'
    case 'COMPLETED':
      return 'bg-gray-500'
    default:
      return 'bg-gray-500'
  }
}

/**
 * Retorna o label do status
 */
export function getStatusLabel(status: EventStatus): string {
  return EVENT_STATUS_LABELS[status]
}

/**
 * Formata data completa em português (ex: "segunda-feira, 15 de janeiro de 2024")
 */
export function formatDateFullLong(isoDate: string): string {
  return format(new Date(isoDate), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })
}

/**
 * Formata hora com prefixo "às" (ex: "às 14:30")
 */
export function formatTimeWithPrefix(isoDate: string): string {
  return format(new Date(isoDate), "'às' HH:mm", { locale: ptBR })
}
