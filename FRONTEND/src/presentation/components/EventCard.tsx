import { Event } from '@/domain/entities/Event'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { formatDateTime, formatPrice, getStatusBackgroundColor, getStatusLabel } from '@/shared/utils/format'
import { Edit, Trash2, Eye } from 'lucide-react'

interface EventCardProps {
  event: Event
  onViewDetails: (id: number) => void
  onEdit: (id: number) => void
  onDelete: (id: number) => void
}

export function EventCard({ event, onViewDetails, onEdit, onDelete }: EventCardProps) {

  return (
    <Card className="w-full flex flex-col h-full">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg font-semibold line-clamp-2 flex-1">{event.title}</CardTitle>
          <Badge className={`${getStatusBackgroundColor(event.status)} text-white flex-shrink-0`}>
            {getStatusLabel(event.status)}
          </Badge>
        </div>
        <CardDescription className="text-sm mt-2">
          {formatDateTime(event.startDate)}
        </CardDescription>
        {event.description && (
          <CardDescription className="text-sm mt-1 line-clamp-2">
            {event.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="flex-1">
        <div className="space-y-2">
          {event.location && (
            <p className="text-sm text-muted-foreground">{event.location}</p>
          )}
          <p className={`text-2xl font-bold ${event.priceValue === 0 ? 'text-green-600' : ''}`}>
            {formatPrice(event.priceValue)}
          </p>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2 flex-wrap pt-4 border-t">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => onViewDetails(event.id)}
          className="flex-1 min-w-0"
        >
          <Eye className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">Detalhes</span>
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => onEdit(event.id)}
          className="flex-1 min-w-0"
        >
          <Edit className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">Editar</span>
        </Button>
        <Button 
          variant="destructive" 
          size="sm" 
          onClick={() => onDelete(event.id)}
          className="flex-1 min-w-0"
        >
          <Trash2 className="h-4 w-4 mr-1.5 sm:mr-2" />
          <span className="hidden sm:inline">Excluir</span>
        </Button>
      </CardFooter>
    </Card>
  )
}
