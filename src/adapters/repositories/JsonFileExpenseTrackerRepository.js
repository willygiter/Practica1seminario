import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { ExpenseTrackerRepository } from '../../application/ports/ExpenseTrackerRepository.js';

export class JsonFileExpenseTrackerRepository extends ExpenseTrackerRepository {
  constructor(filePath) {
    super();
    this.filePath = filePath;
  }

  async #readStore() {
    try {
      const content = await readFile(this.filePath, 'utf-8');
      const parsed = JSON.parse(content);
      return {
        budgets: parsed.budgets ?? {},
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      };
    } catch (error) {
      if (error.code === 'ENOENT') {
        return { budgets: {}, expenses: [] };
      }
      throw error;
    }
  }

  async #writeStore(store) {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(store, null, 2), 'utf-8');
  }

  async saveBudget(budget) {
    const store = await this.#readStore();
    store.budgets[budget.category] = budget.monthlyAmount;
    await this.#writeStore(store);
  }

  async findBudgetByCategory(category) {
    const store = await this.#readStore();
    const monthlyAmount = store.budgets[category];
    if (monthlyAmount == null) {
      return null;
    }
    return { category, monthlyAmount };
  }

  async findAllBudgets() {
    const store = await this.#readStore();
    return Object.entries(store.budgets).map(([category, monthlyAmount]) => ({
      category,
      monthlyAmount,
    }));
  }

  async saveExpense(expense) {
    const store = await this.#readStore();
    store.expenses.push({
      id: expense.id,
      amount: expense.amount,
      category: expense.category,
      date: expense.date,
      description: expense.description,
    });
    await this.#writeStore(store);
  }

  async findExpensesByMonth(month) {
    const store = await this.#readStore();
    return store.expenses.filter((expense) => expense.date.startsWith(month));
  }
}
