import { DomainError } from './errors.js';
import { resolveCategory, roundMoney } from './validators.js';

export class Budget {
  constructor({ category, monthlyAmount }) {
    const validCategory = resolveCategory(category);
    const numericAmount = Number(monthlyAmount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new DomainError('El presupuesto mensual debe ser un número mayor que 0 Bs.');
    }

    this.category = validCategory;
    this.monthlyAmount = roundMoney(numericAmount);
  }
}
