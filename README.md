# Personal Expense Tracker (Clean Architecture)

A lightweight, dependency-minimal personal expense tracker and monthly category budget monitor built with **Clean Architecture** in **Node.js (ES Modules)**.

- **Author:** Roy Willians Cayo Berrios
- **Personalization (Carnet ending `71` -> `D2 = 7`, `D1 = 1`):**
  - **Alert Threshold:** `70 + D1` = **71%**
  - **Max Amount per Expense:** `(D2 + 1) × 100` = **800 Bs**
  - **Categories:** `Alimentacion`, `Transporte`, `Vivienda`, `Salud`, `Entretenimiento`

## Tool Versions

| Tool               | Purpose                                                 | Version    |
| ------------------ | ------------------------------------------------------- | ---------- |
| Node.js            | JavaScript Runtime & Built-in Test Runner (`node:test`) | `v24.21.0` |
| npm                | Package Manager                                         | `12.2.0`   |
| ESLint             | Code Linter                                             | `9.39.5`   |
| Prettier           | Code Formatter                                          | `3.10.1`   |
| dependency-cruiser | Architecture Dependency Rule Verifier                   | `17.4.3`   |

## Configuration

The application works out of the box with default values. Optional environment variables:

| Variable         | Default                | Description                                                      |
| ---------------- | ---------------------- | ---------------------------------------------------------------- |
| `STORAGE_TYPE`   | `json`                 | Persistence adapter: `json` (file-based) or `memory` (in-memory) |
| `DATA_FILE_PATH` | `./data/expenses.json` | File path used when `STORAGE_TYPE=json`                          |
| `OUTPUT_FORMAT`  | `text`                 | Presenter output format: `text` or `json`                        |

No manual database setup is required; `./data/expenses.json` is created automatically on first write.

## Installation & Usage

### 1. Install dependencies

```bash
npm install
```

### 2. Run the application

Interactive console mode:

```bash
npm start
```

Direct CLI subcommands:

```bash
# 1. Define monthly budget
node src/infrastructure/cli/index.js budget set Alimentacion 1000

# 2. Register an expense (optional --format text|json)
node src/infrastructure/cli/index.js expense add 710 Alimentacion 2026-12-02 "Supermercado"

# 3. List expenses for a month (optional --category <name>)
node src/infrastructure/cli/index.js expense list 2026-12
node src/infrastructure/cli/index.js expense list 2026-12 --category Alimentacion --format json

# 4. Monthly summary
node src/infrastructure/cli/index.js summary 2026-12
node src/infrastructure/cli/index.js summary 2026-12 --format json
```

### 3. Quality, Tests & Architecture Checks

```bash
# Run automated unit and integration tests (16 tests)
npm test

# Check code formatting
npm run format:check

# Auto-format code
npm run format

# Run linter
npm run lint

# Verify Clean Architecture dependency rules
npm run deps:check
```

## Project Structure & Layer Diagram

```text
Practica1/
├── src/
│   ├── domain/            # Entities (Expense, Budget), business rules, evaluator, DomainError
│   ├── application/       # 4 Use Cases, DTOs, ExpenseTrackerRepository port
│   ├── adapters/          # InMemory & JsonFile repositories, ConsolePresenter, Controller
│   └── infrastructure/    # Env config, single composition root, CLI entrypoint
├── tests/                 # Unit tests (in-memory) & integration test (JSON file persistence)
├── docs/                  # Clean Architecture layer diagram (architecture.md)
├── .github/workflows/     # GitHub Actions CI pipeline (ci.yml)
├── .dependency-cruiser.cjs
├── eslint.config.js
├── .prettierrc
├── .gitignore
└── package.json
```

Dependency flow (always pointing inward):

```text
Infrastructure -> Interface Adapters -> Application -> Domain
```

See [docs/architecture.md](docs/architecture.md) for the full Mermaid and ASCII layer diagrams.

## Sources Consulted

- Robert C. Martin, _Clean Architecture: A Craftsman's Guide to Software Structure and Design_
- Node.js v24 Documentation (`node:test`, `node:fs/promises`, `node:readline/promises`): https://nodejs.org/docs/latest-v24.x/api/
- dependency-cruiser Documentation: https://github.com/sverweij/dependency-cruiser
- ESLint Flat Config Documentation: https://eslint.org/docs/latest/use/configure/
- Prettier Documentation: https://prettier.io/docs/en/
