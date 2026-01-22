import { EventData, EventStatus, Participant } from '@/shared/types'
import { DateRange } from '../value-objects/DateRange'
import { Price } from '../value-objects/Price'

export class Event {
  private constructor(
    public readonly id: number,
    public readonly title: string,
    public readonly description: string | undefined,
    private readonly dateRange: DateRange,
    private readonly price: Price,
    public readonly status: EventStatus,
    public readonly location: string | undefined,
    public readonly participants: Participant[]
  ) {}

  static create(data: EventData): Event {
    const dateRange = DateRange.create(data.startDate, data.endDate)
    const price = Price.create(data.price)
    
    return new Event(
      data.id,
      data.title,
      data.description,
      dateRange,
      price,
      data.status,
      data.location,
      data.participants || []
    )
  }

  get startDate(): string {
    return this.dateRange.startDate
  }

  get endDate(): string {
    return this.dateRange.endDate
  }

  get priceValue(): number {
    return this.price.value
  }

  toData(): EventData {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      startDate: this.startDate,
      endDate: this.endDate,
      price: this.priceValue,
      status: this.status,
      location: this.location,
      participants: this.participants,
    }
  }

  updateStatus(status: EventStatus): Event {
    return new Event(
      this.id,
      this.title,
      this.description,
      this.dateRange,
      this.price,
      status,
      this.location,
      this.participants
    )
  }

  update(data: Partial<Omit<EventData, 'id'>>): Event {
    const dateRange = data.startDate && data.endDate
      ? DateRange.create(data.startDate, data.endDate)
      : this.dateRange
    
    const price = data.price !== undefined
      ? Price.create(data.price)
      : this.price

    return new Event(
      this.id,
      data.title ?? this.title,
      data.description !== undefined ? data.description : this.description,
      dateRange,
      price,
      data.status ?? this.status,
      data.location !== undefined ? data.location : this.location,
      data.participants ?? this.participants
    )
  }
}
