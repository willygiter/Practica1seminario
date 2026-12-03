import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { InMemoryExpenseTrackerRepository } from '../src/adapters/repositories/InMemoryExpenseTrackerRepository.js';
import { GetMonthlySummaryUseCase } from '../src/application/use-cases/GetMonthlySummaryUseCase.js';
import { ListExpensesUseCase } from '../src/application/use-cases/ListExpensesUseCase.js';
import { RegisterExpenseUseCase } from '../src/application/use-cases/RegisterExpenseUseCase.js';
import { SetBudgetUseCase } from '../src/application/use-cases/SetBudgetUseCase.js';
import { DomainError } from '../src/domain/errors.js';
import { ALERT_THRESHOLD_PERCENT, BUDGET_STATUS, MAX_EXPENSE_AMOUNT } from '../src/domain/rules.js';

function createUseCases() {
  const repository = new InMemoryExpenseTrackerRepository();
  return {
    repository,
    setBudget: new SetBudgetUseCase(repository),
    registerExpense: new RegisterExpenseUseCase(repository),
    listExpenses: new ListExpensesUseCase(repository),
    getMonthlySummary: new GetMonthlySummaryUseCase(repository),
  };
}

describe('Personal Expense Tracker - Use Cases & Business Rules', () => {
  it('1. defines and updates a monthly budget for a valid category', async () => {
    const { setBudget, repository } = createUseCases();

    const first = await setBudget.execute({ category: 'Alimentacion', monthlyAmount: 1000 });
    assert.deepEqual(first, { category: 'Alimentacion', monthlyAmount: 1000 });

    const updated = await setBudget.execute({ category: 'Alimentacion', monthlyAmount: 1200 });
    assert.deepEqual(updated, { category: 'Alimentacion', monthlyAmount: 1200 });

    const stored = await repository.findBudgetByCategory('Alimentacion');
    assert.equal(stored.monthlyAmount, 1200);
  });

  it('2. rejects non-positive budget amounts and unknown categories', async () => {
    const { setBudget } = createUseCases();

    await assert.rejects(
      () => setBudget.execute({ category: 'Alimentacion', monthlyAmount: 0 }),
      DomainError
    );
    await assert.rejects(
      () => setBudget.execute({ category: 'Viajes', monthlyAmount: 500 }),
      DomainError
    );
  });

  it('3. registers a valid expense up to max allowed amount (800 Bs) with OK status', async () => {
    const { setBudget, registerExpense } = createUseCases();
    await setBudget.execute({ category: 'Vivienda', monthlyAmount: 2000 });

    const result = await registerExpense.execute({
      amount: MAX_EXPENSE_AMOUNT,
      category: 'Vivienda',
      date: '2026-12-01',
      description: 'Pago parcial de alquiler',
      referenceDate: '2026-12-03',
    });

    assert.equal(result.expense.amount, 800);
    assert.equal(result.categoryStatus, BUDGET_STATUS.OK);
    assert.equal(result.alert, null);
  });

  it('4. rejects expense with amount <= 0', async () => {
    const { registerExpense } = createUseCases();

    await assert.rejects(
      () =>
        registerExpense.execute({
          amount: -25,
          category: 'Transporte',
          date: '2026-12-02',
          description: 'Pasaje inválido',
          referenceDate: '2026-12-03',
        }),
      DomainError
    );
  });

  it('5. rejects expense exceeding personalized max amount (800 Bs)', async () => {
    const { registerExpense } = createUseCases();

    await assert.rejects(
      () =>
        registerExpense.execute({
          amount: 801,
          category: 'Salud',
          date: '2026-12-02',
          description: 'Consulta fuera de límite',
          referenceDate: '2026-12-03',
        }),
      /800 Bs/
    );
  });

  it('6. rejects expense with an invalid category', async () => {
    const { registerExpense } = createUseCases();

    await assert.rejects(
      () =>
        registerExpense.execute({
          amount: 100,
          category: 'Tecnologia',
          date: '2026-12-02',
          description: 'Mouse nuevo',
          referenceDate: '2026-12-03',
        }),
      DomainError
    );
  });

  it('7. rejects expense with a future date', async () => {
    const { registerExpense } = createUseCases();

    await assert.rejects(
      () =>
        registerExpense.execute({
          amount: 50,
          category: 'Transporte',
          date: '2026-12-10',
          description: 'Viaje futuro',
          referenceDate: '2026-12-03',
        }),
      /futura/
    );
  });

  it('8. emits CERCA DEL LÍMITE alert at 71% threshold and persists the expense', async () => {
    const { setBudget, registerExpense, listExpenses } = createUseCases();
    await setBudget.execute({ category: 'Alimentacion', monthlyAmount: 1000 });

    const result = await registerExpense.execute({
      amount: 710,
      category: 'Alimentacion',
      date: '2026-12-02',
      description: 'Compra mensual de mercado',
      referenceDate: '2026-12-03',
    });

    assert.equal(ALERT_THRESHOLD_PERCENT, 71);
    assert.equal(result.alert, BUDGET_STATUS.NEAR_LIMIT);
    assert.equal(result.categoryStatus, BUDGET_STATUS.NEAR_LIMIT);
    assert.equal(result.percentageUsed, 71);

    const listed = await listExpenses.execute({ month: '2026-12' });
    assert.equal(listed.count, 1);
  });

  it('9. emits EXCEDIDO alert when exceeding 100% of budget and persists the expense', async () => {
    const { setBudget, registerExpense, listExpenses } = createUseCases();
    await setBudget.execute({ category: 'Entretenimiento', monthlyAmount: 500 });

    await registerExpense.execute({
      amount: 350,
      category: 'Entretenimiento',
      date: '2026-12-01',
      description: 'Cine y cena',
      referenceDate: '2026-12-03',
    });

    const second = await registerExpense.execute({
      amount: 200,
      category: 'Entretenimiento',
      date: '2026-12-02',
      description: 'Concierto',
      referenceDate: '2026-12-03',
    });

    assert.equal(second.alert, BUDGET_STATUS.EXCEEDED);
    assert.equal(second.categoryStatus, BUDGET_STATUS.EXCEEDED);
    assert.equal(second.totalCategorySpent, 550);

    const listed = await listExpenses.execute({
      month: '2026-12',
      category: 'Entretenimiento',
    });
    assert.equal(listed.count, 2);
  });

  it('10. registers expense without alert when category has no budget', async () => {
    const { registerExpense } = createUseCases();

    const result = await registerExpense.execute({
      amount: 120,
      category: 'Salud',
      date: '2026-12-02',
      description: 'Farmacia',
      referenceDate: '2026-12-03',
    });

    assert.equal(result.alert, null);
    assert.equal(result.categoryStatus, BUDGET_STATUS.NO_BUDGET);
    assert.equal(result.categoryBudget, null);
  });

  it('11. isolates accumulated monthly spending per month', async () => {
    const { setBudget, registerExpense } = createUseCases();
    await setBudget.execute({ category: 'Transporte', monthlyAmount: 500 });

    await registerExpense.execute({
      amount: 450,
      category: 'Transporte',
      date: '2026-11-20',
      description: 'Gastos de noviembre',
      referenceDate: '2026-12-03',
    });

    const december = await registerExpense.execute({
      amount: 100,
      category: 'Transporte',
      date: '2026-12-01',
      description: 'Movilidad diciembre',
      referenceDate: '2026-12-03',
    });

    assert.equal(december.totalCategorySpent, 100);
    assert.equal(december.alert, null);
    assert.equal(december.categoryStatus, BUDGET_STATUS.OK);
  });

  it('12. lists expenses for a month with optional category filter', async () => {
    const { registerExpense, listExpenses } = createUseCases();

    await registerExpense.execute({
      amount: 80,
      category: 'Alimentacion',
      date: '2026-12-02',
      description: 'Almuerzo',
      referenceDate: '2026-12-03',
    });
    await registerExpense.execute({
      amount: 40,
      category: 'Transporte',
      date: '2026-12-01',
      description: 'Taxi',
      referenceDate: '2026-12-03',
    });

    const allDecember = await listExpenses.execute({ month: '2026-12' });
    assert.equal(allDecember.count, 2);
    assert.equal(allDecember.totalAmount, 120);

    const onlyTransport = await listExpenses.execute({
      month: '2026-12',
      category: 'Transporte',
    });
    assert.equal(onlyTransport.count, 1);
    assert.equal(onlyTransport.totalAmount, 40);
  });

  it('13. builds monthly summary showing OK, CERCA DEL LÍMITE, EXCEDIDO and SIN PRESUPUESTO', async () => {
    const { setBudget, registerExpense, getMonthlySummary } = createUseCases();

    await setBudget.execute({ category: 'Alimentacion', monthlyAmount: 1000 });
    await setBudget.execute({ category: 'Transporte', monthlyAmount: 500 });
    await setBudget.execute({ category: 'Vivienda', monthlyAmount: 1000 });

    await registerExpense.execute({
      amount: 200,
      category: 'Alimentacion',
      date: '2026-12-01',
      description: 'Desayunos',
      referenceDate: '2026-12-03',
    });
    await registerExpense.execute({
      amount: 400,
      category: 'Transporte',
      date: '2026-12-01',
      description: 'Combustible',
      referenceDate: '2026-12-03',
    });
    await registerExpense.execute({
      amount: 600,
      category: 'Vivienda',
      date: '2026-12-01',
      description: 'Alquiler',
      referenceDate: '2026-12-03',
    });
    await registerExpense.execute({
      amount: 500,
      category: 'Vivienda',
      date: '2026-12-02',
      description: 'Servicios básicos',
      referenceDate: '2026-12-03',
    });

    const summary = await getMonthlySummary.execute({ month: '2026-12' });
    const byCategory = new Map(summary.categories.map((c) => [c.category, c]));

    assert.equal(byCategory.get('Alimentacion').status, BUDGET_STATUS.OK);
    assert.equal(byCategory.get('Transporte').status, BUDGET_STATUS.NEAR_LIMIT);
    assert.equal(byCategory.get('Vivienda').status, BUDGET_STATUS.EXCEEDED);
    assert.equal(byCategory.get('Salud').status, BUDGET_STATUS.NO_BUDGET);
    assert.equal(summary.totalSpent, 1700);
  });
});
