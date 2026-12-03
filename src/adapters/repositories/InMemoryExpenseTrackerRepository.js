import { ExpenseTrackerRepository } from '../../application/ports/ExpenseTrackerRepository.js';

export class InMemoryExpenseTrackerRepository extends ExpenseTrackerRepository {
  constructor() {
    super();
    this.budgets = new Map();
    this.expenses = [];
  }

  async saveBudget(budget) {
    this.budgets.set(budget.category, {
      category: budget.category,
      monthlyAmount: budget.monthlyAmount,
    });
  }

  async findBudgetByCategory(category) {
    return this.budgets.get(category) ?? null;
  }

  async findAllBudgets() {
    return Array.from(this.budgets.values());
  }

  async saveExpense(expense) {
    this.expenses.push({
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description,
    });
  }

  async findExpensesByMonth(month) {
    return this.expenses.filter((expense) => expense.date.startsWith(month));
  }
}
