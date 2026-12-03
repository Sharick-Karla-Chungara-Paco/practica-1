'use strict';

const ALERT_PERCENT = 78;
const MAX_EXPENSE_CENTAVOS = 60_000;
const CATEGORIES = Object.freeze([
  'alimentacion',
  'transporte',
  'estudios',
  'salud',
  'recreacion',
]);

function validateCategory(category) {
  if (!CATEGORIES.includes(category)) {
    throw new Error(`Categoría inválida. Elige: ${CATEGORIES.join(', ')}.`);
  }
}

function createExpense({ amountCentavos, category, date, description }, today) {
  if (!Number.isSafeInteger(amountCentavos) || amountCentavos <= 0) {
    throw new Error('El monto del gasto debe ser mayor que cero.');
  }
  if (amountCentavos > MAX_EXPENSE_CENTAVOS) {
    throw new Error(
      `El monto máximo por gasto es ${MAX_EXPENSE_CENTAVOS / 100} Bs.`,
    );
  }
  validateCategory(category);

  const parsed = new Date(date);
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    throw new Error('La fecha debe ser válida y tener el formato AAAA-MM-DD.');
  }
  if (date > today) {
    throw new Error('La fecha del gasto no puede ser futura.');
  }
  return { amountCentavos, category, date, description };
}

function budgetStatus(totalCentavos, budgetCentavos) {
  if (budgetCentavos == null) return 'SIN PRESUPUESTO';
  if (totalCentavos > budgetCentavos) return 'EXCEDIDO';
  if (
    BigInt(totalCentavos) * 100n >=
    BigInt(budgetCentavos) * BigInt(ALERT_PERCENT)
  ) {
    return 'CERCA DEL LÍMITE';
  }
  return 'OK';
}

module.exports = {
  ALERT_PERCENT,
  MAX_EXPENSE_CENTAVOS,
  CATEGORIES,
  validateCategory,
  createExpense,
  budgetStatus,
};
