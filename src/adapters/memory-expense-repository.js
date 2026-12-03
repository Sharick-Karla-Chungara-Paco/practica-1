'use strict';

function createMemoryExpenseRepository() {
  const budgets = new Map();
  const expenses = [];

  return {
    setBudget(category, amountCentavos) {
      budgets.set(category, amountCentavos);
    },
    getBudget(category) {
      return budgets.get(category) ?? null;
    },
    addExpense(expense) {
      expenses.push({ ...expense });
    },
    listExpenses({ month, category }) {
      return expenses
        .filter(
          (expense) =>
            expense.date.slice(0, 7) === month &&
            (category === undefined || expense.category === category),
        )
        .map((expense) => ({ ...expense }));
    },
  };
}

module.exports = { createMemoryExpenseRepository };
