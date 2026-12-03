'use strict';

const assert = require('node:assert/strict');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const test = require('node:test');
const {
  createSqliteExpenseRepository,
} = require('../src/adapters/sqlite-expense-repository');
const {
  createExpenseUseCases,
} = require('../src/application/expense-use-cases');

test('SQLite retains budgets and expenses after reopening the database', (t) => {
  const folder = mkdtempSync(join(tmpdir(), 'expense-sqlite-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const filename = join(folder, 'expenses.sqlite');
  const original = createSqliteExpenseRepository(filename);
  const today = () => '2026-12-02';
  const expense = {
    amountCentavos: 7800,
    category: 'estudios',
    date: '2026-12-02',
    description: 'Libros',
  };
  try {
    const app = createExpenseUseCases(original, today);
    app.defineBudget({ category: 'estudios', amountCentavos: 9000 });
    app.defineBudget({ category: 'estudios', amountCentavos: 10000 });
    app.registerExpense(expense);
    app.registerExpense({ ...expense, category: 'salud' });
    app.registerExpense({ ...expense, date: '2026-11-30' });
  } finally {
    original.close();
  }

  const reopened = createSqliteExpenseRepository(filename);
  try {
    const app = createExpenseUseCases(reopened, today);
    assert.equal(app.listExpenses({ month: '2026-12' }).length, 2);
    assert.deepEqual(
      app.listExpenses({ month: '2026-12', category: 'estudios' }),
      [expense],
    );
    assert.deepEqual(
      app
        .monthlySummary({ month: '2026-12' })
        .find((row) => row.category === 'estudios'),
      {
        category: 'estudios',
        totalCentavos: 7800,
        budgetCentavos: 10000,
        remainingCentavos: 2200,
        status: 'CERCA DEL LÍMITE',
      },
    );
  } finally {
    reopened.close();
  }
});
