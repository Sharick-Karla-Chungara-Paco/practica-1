'use strict';

function asBolivianos(centavos) {
  return centavos === null ? null : centavos / 100;
}

function formatAmount(amount) {
  return amount === null ? '—' : `${amount.toFixed(2)} Bs`;
}

function expenseView({ amountCentavos, ...expense }) {
  return { ...expense, amountBs: asBolivianos(amountCentavos) };
}

function expenseLine(expense) {
  return `${expense.date} | ${expense.category} | ${formatAmount(expense.amountBs)} | ${expense.description}`;
}

function presentResult({ operation, result, author, format = 'text' }) {
  let data;
  let lines;
  switch (operation) {
    case 'budget':
      data = {
        category: result.category,
        amountBs: asBolivianos(result.amountCentavos),
      };
      lines = [
        `Presupuesto de ${data.category}: ${formatAmount(data.amountBs)}`,
      ];
      break;
    case 'add':
      data = { expense: expenseView(result.expense), alert: result.alert };
      lines = [`Gasto registrado: ${expenseLine(data.expense)}`];
      if (data.alert) lines.push(`Alerta: ${data.alert}`);
      break;
    case 'list':
      data = result.map(expenseView);
      lines = data.length
        ? data.map(expenseLine)
        : ['No hay gastos para la consulta.'];
      break;
    case 'summary':
      data = result.map((row) => ({
        category: row.category,
        totalBs: asBolivianos(row.totalCentavos),
        budgetBs: asBolivianos(row.budgetCentavos),
        remainingBs: asBolivianos(row.remainingCentavos),
        status: row.status,
      }));
      lines = data.map(
        (row) =>
          `${row.category} | Gastado: ${formatAmount(row.totalBs)} | Presupuesto: ${formatAmount(row.budgetBs)} | Restante: ${formatAmount(row.remainingBs)} | ${row.status}`,
      );
      break;
    default:
      throw new Error('Operación de presentación inválida.');
  }

  if (format === 'json')
    return JSON.stringify({ author, operation, data }, null, 2);
  if (format === 'text')
    return [`Control de gastos personales | ${author}`, ...lines].join('\n');
  throw new Error('Formato inválido. Usa text o json.');
}

module.exports = { presentResult };
