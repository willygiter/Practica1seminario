import { Expense } from '../../domain/Expense.js';
import { evaluateCategoryBudget } from '../../domain/budgetEvaluator.js';
import { ALERT_THRESHOLD_PERCENT } from '../../domain/rules.js';
import { toExpenseDTO } from '../dtos/index.js';

export class RegisterExpenseUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  async execute(input) {
    const expense = new Expense({
      amount: input.amount,
      category: input.category,
      date: input.date,
      description: input.description,
      referenceDate: input.referenceDate,
    });

    await this.repository.saveExpense(expense);

    const monthExpenses = await this.repository.findExpensesByMonth(expense.month);
    const totalCategorySpent = monthExpenses
      .filter((item) => item.category === expense.category)
      .reduce((sum, item) => sum + item.amount, 0);

    const budget = await this.repository.findBudgetByCategory(expense.category);
    const evaluation = evaluateCategoryBudget(
      totalCategorySpent,
      budget ? budget.monthlyAmount : null
    );

    return {
      expense: toExpenseDTO(expense),
      month: expense.month,
      alert: evaluation.alert,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
      categoryStatus: evaluation.status,
      totalCategorySpent: evaluation.totalSpent,
      categoryBudget: evaluation.budget,
      remaining: evaluation.remaining,
      percentageUsed: evaluation.percentageUsed,
    };
  }
}
