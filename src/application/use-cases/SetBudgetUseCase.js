import { Budget } from '../../domain/Budget.js';

export class SetBudgetUseCase {
  constructor(repository) {
    this.repository = repository;
  }

  async execute(input) {
    const budget = new Budget({
      category: input.category,
      monthlyAmount: input.monthlyAmount,
    });

    await this.repository.saveBudget(budget);

    return {
      category: budget.category,
      monthlyAmount: budget.monthlyAmount,
    };
  }
}
