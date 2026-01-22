import { Event } from '@/domain/entities/Event'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Edit, Trash2, Eye, Calendar, Clock, MapPin } from 'lucide-react'
import { formatDateFull, formatTime, formatPrice, getStatusColorClasses, getStatusLabel } from '@/shared/utils/format'

interface EventTableProps {
  events: Event[]
  onViewDetails: (id: number) => void
  onEdit: (id: number) => void
  onDelete: (id: number) => void
}

export function EventTable({ events, onViewDetails, onEdit, onDelete }: EventTableProps) {

  return (
    <div className="rounded-md border">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="h-12 px-4 text-left align-middle font-medium">Evento</th>
              <th className="h-12 px-4 text-left align-middle font-medium">Data</th>
              <th className="h-12 px-4 text-left align-middle font-medium">Local</th>
              <th className="h-12 px-4 text-left align-middle font-medium">Preço</th>
              <th className="h-12 px-4 text-left align-middle font-medium">Status</th>
              <th className="h-12 px-4 text-left align-middle font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} className="border-b transition-colors hover:bg-muted/50">
                <td className="p-4 align-middle">
                  <div>
                    <div className="font-medium">{event.title}</div>
                    {event.description && (
                      <div className="text-sm text-muted-foreground mt-1">
                        {event.description}
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-4 align-middle">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {formatDateFull(event.startDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {formatTime(event.startDate)}
                    </span>
                  </div>
                </td>
                <td className="p-4 align-middle">
                  {event.location ? (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{event.location}</span>
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">-</span>
                  )}
                </td>
                <td className="p-4 align-middle">
                  <span className={`text-sm ${event.priceValue === 0 ? 'font-medium text-green-600' : ''}`}>
                    {formatPrice(event.priceValue)}
                  </span>
                </td>
                <td className="p-4 align-middle">
                  <Badge className={`${getStatusColorClasses(event.status)} border`}>
                    {getStatusLabel(event.status)}
                  </Badge>
                </td>
                <td className="p-4 align-middle">
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => onViewDetails(event.id)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => onEdit(event.id)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => onDelete(event.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile List View */}
      <div className="md:hidden divide-y">
        {events.map((event) => (
          <div key={event.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-base leading-tight">{event.title}</h3>
                {event.description && (
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {event.description}
                  </p>
                )}
              </div>
              <Badge className={`${getStatusColorClasses(event.status)} border flex-shrink-0`}>
                {getStatusLabel(event.status)}
              </Badge>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span>
                  {formatDateFull(event.startDate)}
                </span>
                <Clock className="h-4 w-4 text-muted-foreground ml-2 flex-shrink-0" />
                <span className="text-muted-foreground">
                  {formatTime(event.startDate)}
                </span>
              </div>

              {event.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">{event.location}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <span className={`font-semibold ${event.priceValue === 0 ? 'text-green-600' : ''}`}>
                  {formatPrice(event.priceValue)}
                </span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onViewDetails(event.id)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onEdit(event.id)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onDelete(event.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
