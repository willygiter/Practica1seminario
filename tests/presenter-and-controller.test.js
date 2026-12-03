import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ExpenseTrackerController } from '../src/adapters/controllers/ExpenseTrackerController.js';
import { ConsolePresenter } from '../src/adapters/presenters/ConsolePresenter.js';
import { InMemoryExpenseTrackerRepository } from '../src/adapters/repositories/InMemoryExpenseTrackerRepository.js';
import { GetMonthlySummaryUseCase } from '../src/application/use-cases/GetMonthlySummaryUseCase.js';
import { ListExpensesUseCase } from '../src/application/use-cases/ListExpensesUseCase.js';
import { RegisterExpenseUseCase } from '../src/application/use-cases/RegisterExpenseUseCase.js';
import { SetBudgetUseCase } from '../src/application/use-cases/SetBudgetUseCase.js';
import { OWNER_NAME } from '../src/domain/rules.js';

function createController(defaultFormat = 'text') {
  const repository = new InMemoryExpenseTrackerRepository();
  const presenter = new ConsolePresenter(defaultFormat);
  return new ExpenseTrackerController({
    setBudgetUseCase: new SetBudgetUseCase(repository),
    registerExpenseUseCase: new RegisterExpenseUseCase(repository),
    listExpensesUseCase: new ListExpensesUseCase(repository),
    getMonthlySummaryUseCase: new GetMonthlySummaryUseCase(repository),
    presenter,
  });
}

describe('Presenter & Controller Adapters', () => {
  it('14. formats output in both readable text and JSON including owner name', async () => {
    const controller = createController('text');

    const textRes = await controller.setBudget(
      { category: 'Alimentacion', monthlyAmount: 900 },
      'text'
    );
    assert.equal(textRes.ok, true);
    assert.match(textRes.output, new RegExp(OWNER_NAME));
    assert.match(textRes.output, /900\.00 Bs/);

    const jsonRes = await controller.getMonthlySummary({ month: '2026-12' }, 'json');
    assert.equal(jsonRes.ok, true);
    const parsed = JSON.parse(jsonRes.output);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.owner, OWNER_NAME);
    assert.equal(parsed.data.month, '2026-12');
  });

  it('15. presents domain validation errors clearly in text and JSON', async () => {
    const controller = createController('text');

    const errText = await controller.registerExpense(
      {
        amount: 950,
        category: 'Salud',
        date: '2026-12-01',
        description: 'Excede límite',
        referenceDate: '2026-12-03',
      },
      'text'
    );
    assert.equal(errText.ok, false);
    assert.match(errText.output, /800 Bs/);

    const errJson = await controller.registerExpense(
      {
        amount: 50,
        category: 'Invalida',
        date: '2026-12-01',
        description: 'Categoría mala',
        referenceDate: '2026-12-03',
      },
      'json'
    );
    assert.equal(errJson.ok, false);
    const parsed = JSON.parse(errJson.output);
    assert.equal(parsed.ok, false);
    assert.match(parsed.error, /Categoría inválida/);
  });
});
