'use strict';

const { DatabaseSync } = require('node:sqlite');

function createSqliteExpenseRepository(filename) {
  const db = new DatabaseSync(filename);
  db.exec(`
    CREATE TABLE IF NOT EXISTS budgets (
      category TEXT PRIMARY KEY,
      amount_centavos INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY,
      amount_centavos INTEGER NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      description TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS expenses_by_date ON expenses(date);
  `);

  const setBudget = db.prepare(`
    INSERT INTO budgets (category, amount_centavos) VALUES (?, ?)
    ON CONFLICT (category) DO UPDATE SET amount_centavos = excluded.amount_centavos
  `);
  const getBudget = db.prepare(
    'SELECT amount_centavos FROM budgets WHERE category = ?',
  );
  const addExpense = db.prepare(`
    INSERT INTO expenses (amount_centavos, category, date, description)
    VALUES (?, ?, ?, ?)
  `);
  const selection = `
    SELECT amount_centavos AS amountCentavos, category, date, description
    FROM expenses WHERE date >= ? AND date <= ?
  `;
  const listMonth = db.prepare(`${selection} ORDER BY id`);
  const listCategory = db.prepare(`${selection} AND category = ? ORDER BY id`);

  return {
    setBudget(category, amountCentavos) {
      setBudget.run(category, amountCentavos);
    },
    getBudget(category) {
      return getBudget.get(category)?.amount_centavos ?? null;
    },
    addExpense({ amountCentavos, category, date, description }) {
      addExpense.run(amountCentavos, category, date, description);
    },
    listExpenses({ month, category }) {
      const from = `${month}-01`;
      const to = `${month}-31`;
      const rows =
        category === undefined
          ? listMonth.all(from, to)
          : listCategory.all(from, to, category);
      return rows.map((row) => ({ ...row }));
    },
    close() {
      db.close();
    },
  };
}

module.exports = { createSqliteExpenseRepository };
