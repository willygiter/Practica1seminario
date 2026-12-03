import { DomainError } from './errors.js';
import { MAX_EXPENSE_AMOUNT } from './rules.js';
import { formatLocalDate, resolveCategory, roundMoney } from './validators.js';

function parseStrictDate(rawDate) {
  if (typeof rawDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(rawDate.trim())) {
    throw new DomainError('La fecha debe tener el formato YYYY-MM-DD (por ejemplo, 2026-12-03).');
  }

  const value = rawDate.trim();
  const [yearStr, monthStr, dayStr] = value.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new DomainError(`La fecha "${value}" no es una fecha válida en el calendario.`);
  }

  return value;
}

function generateId() {
  return `exp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export class Expense {
  constructor({ id, amount, category, date, description, referenceDate }) {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new DomainError('El monto del gasto debe ser un número mayor que 0 Bs.');
    }
    if (numericAmount > MAX_EXPENSE_AMOUNT) {
      throw new DomainError(
        `El monto del gasto (${numericAmount} Bs) supera el máximo permitido de ${MAX_EXPENSE_AMOUNT} Bs.`
      );
    }

    const validCategory = resolveCategory(category);
    const validDate = parseStrictDate(date);
    const today = referenceDate ? parseStrictDate(referenceDate) : formatLocalDate();

    if (validDate > today) {
      throw new DomainError(
        `La fecha del gasto (${validDate}) no puede ser futura (hoy es ${today}).`
      );
    }

    if (typeof description !== 'string' || description.trim() === '') {
      throw new DomainError('La descripción del gasto es obligatoria.');
    }

    this.id = id ?? generateId();
    this.amount = roundMoney(numericAmount);
    this.category = validCategory;
    this.date = validDate;
    this.description = description.trim();
  }

  get month() {
    return this.date.slice(0, 7);
  }
}
