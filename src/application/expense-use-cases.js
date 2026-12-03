'use strict';

const {
  CATEGORIES,
  budgetStatus,
  createExpense,
  validateCategory,
} = require('../domain/expense-policy');

/** @typedef {{amountCentavos: number, category: string, date: string, description: string}} ExpenseDto */
/** @typedef {{month: string, category?: string}} ExpenseQuery */
/**
 * @typedef {Object} ExpenseRepository
 * @property {(category: string, amountCentavos: number) => void} setBudget
 * @property {(category: string) => number | null} getBudget
 * @property {(expense: ExpenseDto) => void} addExpense
 * @property {(query: ExpenseQuery) => ExpenseDto[]} listExpenses
 */

function validateMonth(month) {
  if (typeof month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new Error('El mes debe tener el formato AAAA-MM.');
  }
}

/**
 * @param {ExpenseRepository} repository
 * @param {() => string} today Fecha local en formato AAAA-MM-DD.
 */
function createExpenseUseCases(repository, today) {
  return {
    defineBudget({ category, amountCentavos }) {
      validateCategory(category);
      if (!Number.isSafeInteger(amountCentavos) || amountCentavos <= 0) {
        throw new Error('El presupuesto debe ser mayor que cero.');
      }
      repository.setBudget(category, amountCentavos);
      return { category, amountCentavos };
    },

    registerExpense(input) {
      const expense = createExpense(input, today());
      const month = expense.date.slice(0, 7);
      const previousExpenses = repository.listExpenses({
        month,
        category: expense.category,
      });
      const total = sumExpenses(previousExpenses) + expense.amountCentavos;
      const budget = repository.getBudget(expense.category);
      const status = budgetStatus(total, budget);
      repository.addExpense(expense);
      const alert =
        status === 'CERCA DEL LÍMITE' || status === 'EXCEDIDO' ? status : null;
      return { expense, alert };
    },

    listExpenses({ month, category }) {
      validateMonth(month);
      if (category !== undefined) validateCategory(category);
      return repository.listExpenses({ month, category });
    },

    monthlySummary({ month }) {
      validateMonth(month);
      const expenses = repository.listExpenses({ month });
      return CATEGORIES.map((category) => {
        const totalCentavos = sumExpenses(
          expenses.filter((expense) => expense.category === category),
        );
        const budgetCentavos = repository.getBudget(category);
        return {
          category,
          totalCentavos,
          budgetCentavos,
          remainingCentavos:
            budgetCentavos === null ? null : budgetCentavos - totalCentavos,
          status: budgetStatus(totalCentavos, budgetCentavos),
        };
      });
    },
  };
}

function sumExpenses(expenses) {
  return expenses.reduce((total, expense) => total + expense.amountCentavos, 0);
}

module.exports = { createExpenseUseCases };
