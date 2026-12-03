'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createExpense, budgetStatus } = require('../src/domain/expense-policy');

const today = '2026-12-02';
const expense = {
  amountCentavos: 60000,
  category: 'estudios',
  date: today,
  description: 'Libros',
};

test('accepts the maximum amount and the current date', () => {
  assert.deepEqual(createExpense(expense, today), expense);
});

test('rejects zero and amounts above the maximum', () => {
  assert.throws(
    () => createExpense({ ...expense, amountCentavos: 0 }, today),
    /mayor que cero/,
  );
  assert.throws(
    () => createExpense({ ...expense, amountCentavos: 60001 }, today),
    /600 Bs/,
  );
});

test('rejects an unknown expense category', () => {
  assert.throws(
    () => createExpense({ ...expense, category: 'otra' }, today),
    /Categoría inválida/,
  );
});

test('rejects future dates and nonexistent calendar dates', () => {
  assert.throws(
    () => createExpense({ ...expense, date: '2026-12-03' }, today),
    /futura/,
  );
  assert.throws(
    () => createExpense({ ...expense, date: '2026-11-31' }, today),
    /fecha debe ser válida/,
  );
});

test('starts the budget alert at exactly 78 percent', () => {
  assert.equal(budgetStatus(7799, 10000), 'OK');
  assert.equal(budgetStatus(7800, 10000), 'CERCA DEL LÍMITE');
});

test('marks the budget exceeded only above 100 percent', () => {
  assert.equal(budgetStatus(10000, 10000), 'CERCA DEL LÍMITE');
  assert.equal(budgetStatus(10001, 10000), 'EXCEDIDO');
  assert.equal(budgetStatus(10001, null), 'SIN PRESUPUESTO');
});
