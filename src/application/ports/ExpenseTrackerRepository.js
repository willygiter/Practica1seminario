/**
 * Repository contract (port) for persisting and querying budgets and expenses.
 * Implemented by interface adapters (e.g. InMemory, JsonFile).
 */
export class ExpenseTrackerRepository {
  async saveBudget(_budget) {
    throw new Error('Method saveBudget() must be implemented.');
  }

  async findBudgetByCategory(_category) {
    throw new Error('Method findBudgetByCategory() must be implemented.');
  }

  async findAllBudgets() {
    throw new Error('Method findAllBudgets() must be implemented.');
  }

  async saveExpense(_expense) {
    throw new Error('Method saveExpense() must be implemented.');
  }

  async findExpensesByMonth(_month) {
    throw new Error('Method findExpensesByMonth() must be implemented.');
  }
}
