# Personal Expense Tracker

Command-line application for tracking personal expenses and monthly category
budgets in bolivianos. This project implements Clean Architecture for the
Seminario de Sistemas course at Universidad Autónoma Tomás Frías.

**Author:** Sharick Karla Chungara Paco

## Requirements

| Tool                                             | Version used     |
| ------------------------------------------------ | ---------------- |
| Node.js, including `node:sqlite` and `node:test` | 22.23.3          |
| npm                                              | 11.2.0           |
| Git for Windows                                  | 2.44.0.windows.1 |
| PowerShell                                       | 7.7.0            |
| Visual Studio Code                               | 1.148.0          |
| ESLint / @eslint/js                              | 10.16.0 / 10.0.1 |
| Prettier                                         | 3.10.1           |
| dependency-cruiser                               | 18.9.0           |

Node.js and npm are required to run the app. Git is used to clone the
repository. PowerShell and Visual Studio Code were used during development.

## Installation

```sh
git clone https://github.com/Sharick-Karla-Chungara-Paco/practica-1.git
cd practica-1
npm ci
npm start -- --help
```

## Usage

These commands demonstrate the four use cases with sample data. Use an
expense date that is today or earlier.

```sh
npm start -- budget estudios 100
npm start -- add estudios 78 2026-12-02 "Books"
npm start -- add estudios 23 2026-12-02 "Materials"
npm start -- list 2026-12 estudios
npm start -- summary 2026-12
node ./src/infrastructure/main.js list 2026-12 estudios '--format=json'
```

The category filter on `list` is optional. The supported categories are
`alimentacion`, `transporte`, `estudios`, `salud`, and `recreacion`.
The maximum individual expense is 600 Bs. The application warns when the
total reaches 78% of the category budget and reports an exceeded budget above
100%. Both alerts allow the expense to be saved.

SQLite is the default and creates `data/expenses.sqlite` on first use.
Set `EXPENSE_DB_PATH` to use a different SQLite file, or set
`EXPENSE_STORAGE=memory` to keep data only for the lifetime of the command.
Both settings are optional. The bundled SQLite module can emit an
experimental-feature notice in Node.js 22.

## Verification

```sh
npm test
npm run format
npm run format:check
npm run lint
npm run check:deps
```

The test suite includes a SQLite integration test that closes and reopens the
same database file. GitHub Actions runs the tests, formatting check, lint, and
dependency rules on pushes and pull requests targeting `main`.

## Architecture

| Directory            | Responsibility                                                                   |
| -------------------- | -------------------------------------------------------------------------------- |
| `src/domain`         | Expense validation and budget status rules                                       |
| `src/application`    | Use cases, DTOs, and repository contract                                         |
| `src/adapters`       | CLI argument parsing, text and JSON presentation, and repository implementations |
| `src/infrastructure` | CLI entry point and dependency composition                                       |
| `tests`              | Domain, use case, and SQLite integration tests                                   |
| `.github/workflows`  | Continuous integration                                                           |

```mermaid
flowchart LR
    Infrastructure --> Adapters
    Infrastructure --> Application
    Adapters -. repository contract .-> Application
    Application --> Domain
```

Arrows point toward the component that supplies a dependency. The repository
contract belongs to the application layer. Infrastructure selects a repository
implementation and injects it into the use cases. The repository adapter
implements the contract structurally.

## References

- [Node.js SQLite API](https://nodejs.org/api/sqlite.html)
- [Node.js test runner](https://nodejs.org/api/test.html)
- [ESLint getting started](https://eslint.org/docs/latest/use/getting-started)
- [Prettier options](https://prettier.io/docs/options)
- [dependency-cruiser documentation](https://github.com/sverweij/dependency-cruiser)
- [GitHub Actions setup-node](https://github.com/actions/setup-node)
