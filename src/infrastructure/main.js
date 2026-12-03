'use strict';

const { mkdirSync } = require('node:fs');
const { dirname, resolve } = require('node:path');
const process = require('node:process');
const { parseCommand, usage } = require('../adapters/expense-cli');
const { presentResult } = require('../adapters/expense-presenter');
const { createExpenseUseCases } = require('../application/expense-use-cases');

const author = 'Sharick Karla Chungara Paco';

function localDate() {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

function openRepository() {
  if (process.env.EXPENSE_STORAGE === 'memory') {
    const {
      createMemoryExpenseRepository,
    } = require('../adapters/memory-expense-repository');
    return createMemoryExpenseRepository();
  }
  if (process.env.EXPENSE_STORAGE && process.env.EXPENSE_STORAGE !== 'sqlite') {
    throw new Error('EXPENSE_STORAGE debe ser sqlite o memory.');
  }
  const {
    createSqliteExpenseRepository,
  } = require('../adapters/sqlite-expense-repository');
  const filename = resolve(
    process.env.EXPENSE_DB_PATH || 'data/expenses.sqlite',
  );
  mkdirSync(dirname(filename), { recursive: true });
  return createSqliteExpenseRepository(filename);
}

function main(args) {
  const command = parseCommand(args);
  if (!command) {
    process.stdout.write(
      `Control de gastos personales | ${author}\n${usage}\n`,
    );
    return;
  }

  const repository = openRepository();
  try {
    const app = createExpenseUseCases(repository, localDate);
    const output = presentResult({
      author,
      format: command.format,
      operation: command.operation,
      result: command.invoke(app),
    });
    process.stdout.write(`${output}\n`);
  } finally {
    repository.close?.();
  }
}

try {
  main(process.argv.slice(2));
} catch (error) {
  process.stderr.write(`Error: ${error.message}\n`);
  process.exitCode = 1;
}
