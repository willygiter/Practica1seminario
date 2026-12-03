import { ExpenseTrackerController } from '../../adapters/controllers/ExpenseTrackerController.js';
import { ConsolePresenter } from '../../adapters/presenters/ConsolePresenter.js';
import { InMemoryExpenseTrackerRepository } from '../../adapters/repositories/InMemoryExpenseTrackerRepository.js';
import { JsonFileExpenseTrackerRepository } from '../../adapters/repositories/JsonFileExpenseTrackerRepository.js';
import { GetMonthlySummaryUseCase } from '../../application/use-cases/GetMonthlySummaryUseCase.js';
import { ListExpensesUseCase } from '../../application/use-cases/ListExpensesUseCase.js';
import { RegisterExpenseUseCase } from '../../application/use-cases/RegisterExpenseUseCase.js';
import { SetBudgetUseCase } from '../../application/use-cases/SetBudgetUseCase.js';
import { loadConfig } from '../config/env.js';

/**
 * Single composition root of the application.
 * All dependency wiring happens exclusively here.
 */
export function createAppContainer(overrides = {}) {
  const config = loadConfig(overrides);

  const repository =
    config.storageType === 'memory'
      ? new InMemoryExpenseTrackerRepository()
      : new JsonFileExpenseTrackerRepository(config.dataFilePath);

  const setBudgetUseCase = new SetBudgetUseCase(repository);
  const registerExpenseUseCase = new RegisterExpenseUseCase(repository);
  const listExpensesUseCase = new ListExpensesUseCase(repository);
  const getMonthlySummaryUseCase = new GetMonthlySummaryUseCase(repository);

  const presenter = new ConsolePresenter(config.outputFormat);

  const controller = new ExpenseTrackerController({
    setBudgetUseCase,
    registerExpenseUseCase,
    listExpensesUseCase,
    getMonthlySummaryUseCase,
    presenter,
  });

  return {
    config,
    repository,
    presenter,
    controller,
  };
}
