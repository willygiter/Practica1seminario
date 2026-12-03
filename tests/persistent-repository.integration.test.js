import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { JsonFileExpenseTrackerRepository } from '../src/adapters/repositories/JsonFileExpenseTrackerRepository.js';
import { GetMonthlySummaryUseCase } from '../src/application/use-cases/GetMonthlySummaryUseCase.js';
import { RegisterExpenseUseCase } from '../src/application/use-cases/RegisterExpenseUseCase.js';
import { SetBudgetUseCase } from '../src/application/use-cases/SetBudgetUseCase.js';
import { BUDGET_STATUS } from '../src/domain/rules.js';

describe('JsonFileExpenseTrackerRepository Integration', () => {
  it('16. persists budgets and expenses across repository restarts', async () => {
    const tempDir = await mkdtemp(join(tmpdir(), 'expense-tracker-test-'));
    const dataFile = join(tempDir, 'store.json');

    try {
      const firstRepo = new JsonFileExpenseTrackerRepository(dataFile);
      const setBudget = new SetBudgetUseCase(firstRepo);
      const registerExpense = new RegisterExpenseUseCase(firstRepo);

      await setBudget.execute({ category: 'Alimentacion', monthlyAmount: 1000 });
      await registerExpense.execute({
        amount: 750,
        category: 'Alimentacion',
        date: '2026-12-02',
        description: 'Supermercado persistente',
        referenceDate: '2026-12-03',
      });

      // New repository instance reading the same file simulates restarting the app
      const restartedRepo = new JsonFileExpenseTrackerRepository(dataFile);
      const getSummary = new GetMonthlySummaryUseCase(restartedRepo);
      const summary = await getSummary.execute({ month: '2026-12' });

      const food = summary.categories.find((c) => c.category === 'Alimentacion');
      assert.equal(food.budget, 1000);
      assert.equal(food.totalSpent, 750);
      assert.equal(food.remaining, 250);
      assert.equal(food.status, BUDGET_STATUS.NEAR_LIMIT);
    } finally {
      await rm(tempDir, { recursive: true, force: true });
    }
  });
});
