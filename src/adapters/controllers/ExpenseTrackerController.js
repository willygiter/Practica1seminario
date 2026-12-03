import {
  createListExpensesInput,
  createMonthlySummaryInput,
  createRegisterExpenseInput,
  createSetBudgetInput,
} from '../../application/dtos/index.js';

export class ExpenseTrackerController {
  constructor({
    setBudgetUseCase,
    registerExpenseUseCase,
    listExpensesUseCase,
    getMonthlySummaryUseCase,
    presenter,
  }) {
    this.setBudgetUseCase = setBudgetUseCase;
    this.registerExpenseUseCase = registerExpenseUseCase;
    this.listExpensesUseCase = listExpensesUseCase;
    this.getMonthlySummaryUseCase = getMonthlySummaryUseCase;
    this.presenter = presenter;
  }

  async setBudget({ category, monthlyAmount }, format) {
    try {
      const input = createSetBudgetInput({ category, monthlyAmount });
      const result = await this.setBudgetUseCase.execute(input);
      return { ok: true, output: this.presenter.presentSetBudget(result, format) };
    } catch (error) {
      return { ok: false, output: this.presenter.presentError(error, format) };
    }
  }

  async registerExpense({ amount, category, date, description, referenceDate }, format) {
    try {
      const input = createRegisterExpenseInput({
        amount,
        category,
        date,
        description,
        referenceDate,
      });
      const result = await this.registerExpenseUseCase.execute(input);
      return { ok: true, output: this.presenter.presentRegisterExpense(result, format) };
    } catch (error) {
      return { ok: false, output: this.presenter.presentError(error, format) };
    }
  }

  async listExpenses({ month, category }, format) {
    try {
      const input = createListExpensesInput({ month, category });
      const result = await this.listExpensesUseCase.execute(input);
      return { ok: true, output: this.presenter.presentListExpenses(result, format) };
    } catch (error) {
      return { ok: false, output: this.presenter.presentError(error, format) };
    }
  }

  async getMonthlySummary({ month }, format) {
    try {
      const input = createMonthlySummaryInput({ month });
      const result = await this.getMonthlySummaryUseCase.execute(input);
      return { ok: true, output: this.presenter.presentMonthlySummary(result, format) };
    } catch (error) {
      return { ok: false, output: this.presenter.presentError(error, format) };
    }
  }
}
