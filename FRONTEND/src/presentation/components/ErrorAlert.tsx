import { Card, CardContent } from './ui/card'
import { AlertCircle } from 'lucide-react'

interface ErrorAlertProps {
  message: string
  onDismiss?: () => void
}

export function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <Card className="border-destructive">
      <CardContent className="pt-6">
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle className="h-5 w-5" />
          <p>{message}</p>
          {onDismiss && (
            <button onClick={onDismiss} className="ml-auto text-sm underline">
              Fechar
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
