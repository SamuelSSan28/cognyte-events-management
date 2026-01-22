export class Price {
  private constructor(public readonly value: number) {}

  static create(value: number): Price {
    if (value < 0) {
      throw new Error('Preço deve ser maior ou igual a zero')
    }

    if (!Number.isFinite(value)) {
      throw new Error('Preço deve ser um número válido')
    }

    return new Price(value)
  }

  isValid(): boolean {
    return this.value >= 0 && Number.isFinite(this.value)
  }
}
