'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  createMemoryExpenseRepository,
} = require('../src/adapters/memory-expense-repository');
const {
  createExpenseUseCases,
} = require('../src/application/expense-use-cases');

function setup() {
  return createExpenseUseCases(
    createMemoryExpenseRepository(),
    () => '2026-12-02',
  );
}

const expense = {
  category: 'estudios',
  date: '2026-12-02',
  amountCentavos: 7800,
  description: 'Libros',
};

test('defines and replaces a category budget', () => {
  const app = setup();
  app.defineBudget({ category: 'estudios', amountCentavos: 9000 });
  app.defineBudget({ category: 'estudios', amountCentavos: 10000 });
  const studies = app.monthlySummary({ month: '2026-12' })[2];
  assert.equal(studies.budgetCentavos, 10000);
});

test('records an expense when no budget is set', () => {
  const app = setup();
  assert.deepEqual(app.registerExpense(expense), { expense, alert: null });
  assert.deepEqual(app.listExpenses({ month: '2026-12' }), [expense]);
});

test('filters expenses by month and category', () => {
  const app = setup();
  app.registerExpense(expense);
  app.registerExpense({ ...expense, category: 'salud' });
  app.registerExpense({ ...expense, date: '2026-11-30' });
  assert.equal(app.listExpenses({ month: '2026-12' }).length, 2);
  assert.deepEqual(
    app.listExpenses({ month: '2026-12', category: 'estudios' }),
    [expense],
  );
});

test('reports both alerts and retains the expenses', () => {
  const app = setup();
  app.defineBudget({ category: 'estudios', amountCentavos: 10000 });
  assert.equal(app.registerExpense(expense).alert, 'CERCA DEL LÍMITE');
  assert.equal(
    app.registerExpense({ ...expense, amountCentavos: 2300 }).alert,
    'EXCEDIDO',
  );
  const summary = app.monthlySummary({ month: '2026-12' });
  assert.equal(summary.length, 5);
  assert.deepEqual(
    summary.find((row) => row.category === 'estudios'),
    {
      category: 'estudios',
      totalCentavos: 10100,
      budgetCentavos: 10000,
      remainingCentavos: -100,
      status: 'EXCEDIDO',
    },
  );
});

test('rejects invalid budgets and query months', () => {
  const app = setup();
  assert.throws(
    () => app.defineBudget({ category: 'estudios', amountCentavos: 0 }),
    /mayor que cero/,
  );
  assert.throws(() => app.monthlySummary({ month: '2026-13' }), /AAAA-MM/);
});
