export class DateRange {
  private constructor(
    public readonly startDate: string,
    public readonly endDate: string
  ) {}

  static create(startDate: string, endDate: string): DateRange {
    const start = new Date(startDate)
    const end = new Date(endDate)

    if (isNaN(start.getTime())) {
      throw new Error('Data de início inválida')
    }

    if (isNaN(end.getTime())) {
      throw new Error('Data de fim inválida')
    }

    if (end <= start) {
      throw new Error('Data de fim deve ser posterior à data de início')
    }

    return new DateRange(startDate, endDate)
  }

  isValid(): boolean {
    try {
      const start = new Date(this.startDate)
      const end = new Date(this.endDate)
      return !isNaN(start.getTime()) && !isNaN(end.getTime()) && end > start
    } catch {
      return false
    }
  }
}
