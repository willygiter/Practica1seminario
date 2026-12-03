# Clean Architecture Diagram

## Dependency Rule

Dependencies always point **inward**:

```text
+-------------------------------------------------------------------+
|                        Infrastructure                             |
|   CLI (index.js), Config (env.js), Composition Root (container)   |
+---------------------------------+---------------------------------+
                                  | depends on
                                  v
+-------------------------------------------------------------------+
|                      Interface Adapters                           |
|   Controllers, ConsolePresenter, InMemory & JsonFile Repositories |
+---------------------------------+---------------------------------+
                                  | depends on
                                  v
+-------------------------------------------------------------------+
|                         Application                               |
|        Use Cases (4), DTOs, ExpenseTrackerRepository Port         |
+---------------------------------+---------------------------------+
                                  | depends on
                                  v
+-------------------------------------------------------------------+
|                           Domain                                  |
|    Entities (Expense, Budget), Business Rules, Evaluator, Errors  |
+-------------------------------------------------------------------+
```

```mermaid
flowchart TB
  INFRA["Infrastructure\n(CLI, Env Config, Composition Root)"]
  ADAPT["Interface Adapters\n(Controller, ConsolePresenter, Repositories)"]
  APP["Application\n(Use Cases, DTOs, Repository Port)"]
  DOM["Domain\n(Entities, Business Rules, Evaluator, DomainError)"]

  INFRA --> ADAPT
  INFRA --> APP
  ADAPT --> APP
  ADAPT --> DOM
  APP --> DOM
```

## Layers Overview

- **`src/domain/`**: Core entities (`Expense`, `Budget`), personalized rules (`OWNER_NAME = "Roy Willians Cayo Berrios"`, `MAX_EXPENSE_AMOUNT = 800`, `ALERT_THRESHOLD_PERCENT = 71`, 5 categories), pure validators, and `budgetEvaluator`. Has zero imports from outer layers, Node built-ins, or npm packages.
- **`src/application/`**: Orchestrates the 4 use cases (`SetBudgetUseCase`, `RegisterExpenseUseCase`, `ListExpensesUseCase`, `GetMonthlySummaryUseCase`), defines plain-object DTO helpers and the `ExpenseTrackerRepository` port. Imports only `src/domain/`.
- **`src/adapters/`**: Implements the repository port (`InMemoryExpenseTrackerRepository`, `JsonFileExpenseTrackerRepository`), formats outputs in `text` or `json` (`ConsolePresenter`), and adapts user input (`ExpenseTrackerController`).
- **`src/infrastructure/`**: Reads environment configuration, wires all dependencies in a single composition root (`container.js`), and exposes the interactive and subcommand CLI (`cli/index.js`).
