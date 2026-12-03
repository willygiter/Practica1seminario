import { evaluateCategoryBudget } from '../../domain/budgetEvaluator.js';
import { ALERT_THRESHOLD_PERCENT, CATEGORIES } from '../../domain/rules.js';
import { roundMoney, validateMonthString } from '../../domain/validators.js';

export class GetMonthlySummaryUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  async execute(input) {
    const month = validateMonthString(input.month);
    const [monthExpenses, budgets] = await Promise.all([
      this.repository.findExpensesByMonth(month),
      this.repository.findAllBudgets(),
    ]);

    const budgetByCategory = new Map(budgets.map((b) => [b.category, b.monthlyAmount]));
    const spentByCategory = new Map();

    for (const expense of monthExpenses) {
      const current = spentByCategory.get(expense.category) ?? 0;
      spentByCategory.set(expense.category, current + expense.amount);
    }

    const categories = CATEGORIES.map((category) => {
      const totalSpent = spentByCategory.get(category) ?? 0;
      const monthlyBudget = budgetByCategory.get(category) ?? null;
      const evaluation = evaluateCategoryBudget(totalSpent, monthlyBudget);

      return {
        category,
        totalSpent: evaluation.totalSpent,
        budget: evaluation.budget,
        remaining: evaluation.remaining,
        percentageUsed: evaluation.percentageUsed,
        status: evaluation.status,
      };
    });

    const totalSpent = roundMoney(categories.reduce((sum, item) => sum + item.totalSpent, 0));

    return {
      month,
      alertThresholdPercent: ALERT_THRESHOLD_PERCENT,
      totalSpent,
      categories,
    };
  }
}
