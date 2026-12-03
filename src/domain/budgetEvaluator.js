import { ALERT_THRESHOLD_PERCENT, BUDGET_STATUS } from './rules.js';
import { roundMoney } from './validators.js';

export function evaluateCategoryBudget(totalSpent, monthlyBudgetAmount) {
  const spent = roundMoney(totalSpent);

  if (monthlyBudgetAmount == null) {
    return {
      totalSpent: spent,
      budget: null,
      remaining: null,
      percentageUsed: null,
      status: BUDGET_STATUS.NO_BUDGET,
      alert: null,
    };
  }

  const budget = roundMoney(monthlyBudgetAmount);
  const remaining = roundMoney(budget - spent);
  const percentageUsed = roundMoney((spent / budget) * 100);

  if (spent > budget) {
    return {
      totalSpent: spent,
      budget,
      remaining,
      percentageUsed,
      status: BUDGET_STATUS.EXCEEDED,
      alert: BUDGET_STATUS.EXCEEDED,
    };
  }

  if (spent * 100 >= budget * ALERT_THRESHOLD_PERCENT) {
    return {
      totalSpent: spent,
      budget,
      remaining,
      percentageUsed,
      status: BUDGET_STATUS.NEAR_LIMIT,
      alert: BUDGET_STATUS.NEAR_LIMIT,
    };
  }

  return {
    totalSpent: spent,
    budget,
    remaining,
    percentageUsed,
    status: BUDGET_STATUS.OK,
    alert: null,
  };
}
