import { resolveCategory, roundMoney, validateMonthString } from '../../domain/validators.js';
import { toExpenseDTO } from '../dtos/index.js';

export class ListExpensesUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  async execute(input) {
    const month = validateMonthString(input.month);
    const categoryFilter = input.category ? resolveCategory(input.category) : null;

    const monthExpenses = await this.repository.findExpensesByMonth(month);
    const filtered = categoryFilter
      ? monthExpenses.filter((item) => item.category === categoryFilter)
      : monthExpenses;

    const sorted = [...filtered].sort((a, b) => a.date.localeCompare(b.date));
    const totalAmount = roundMoney(sorted.reduce((sum, item) => sum + item.amount, 0));

    return {
      month,
      categoryFilter,
      count: sorted.length,
      totalAmount,
      expenses: sorted.map(toExpenseDTO),
    };
  }
}
