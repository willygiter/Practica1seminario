import { DomainError } from './errors.js';
import { CATEGORIES } from './rules.js';

export function resolveCategory(rawCategory) {
  if (typeof rawCategory !== 'string' || rawCategory.trim() === '') {
    throw new DomainError(
      `La categoría es obligatoria. Categorías válidas: ${CATEGORIES.join(', ')}.`
    );
  }

  const normalized = rawCategory.trim().toLowerCase();
  const match = CATEGORIES.find((category) => category.toLowerCase() === normalized);

  if (!match) {
    throw new DomainError(
      `Categoría inválida: "${rawCategory}". Categorías válidas: ${CATEGORIES.join(', ')}.`
    );
  }

  return match;
}

export function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateMonthString(rawMonth) {
  if (typeof rawMonth !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(rawMonth.trim())) {
    throw new DomainError('El mes debe tener el formato YYYY-MM (por ejemplo, 2026-12).');
  }
  return rawMonth.trim();
}
