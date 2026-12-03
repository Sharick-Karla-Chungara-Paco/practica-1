'use strict';

const usage = [
  'npm start -- budget <categoría> <monto>',
  'npm start -- add <categoría> <monto> <AAAA-MM-DD> "<descripción>"',
  'npm start -- list <AAAA-MM> [categoría]',
  'npm start -- summary <AAAA-MM>',
  'Agrega --format=json al final para obtener JSON.',
].join('\n');

function readAmount(value) {
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(value)) {
    throw new Error(
      'Ingresa un monto positivo en Bs, con hasta dos decimales.',
    );
  }
  const [whole, fraction = ''] = value.split(/[.,]/);
  const centavos = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (!Number.isSafeInteger(centavos)) {
    throw new Error('El monto es demasiado grande.');
  }
  return centavos;
}

function parseCommand(args) {
  const [operation, ...fields] = args;
  if (!operation || operation === '--help' || operation === 'help') return null;

  const option = fields.at(-1);
  const format = option?.startsWith('--format=')
    ? fields.pop().slice('--format='.length)
    : 'text';
  if (format !== 'text' && format !== 'json') {
    throw new Error('Formato inválido. Usa --format=text o --format=json.');
  }

  const [first, second, third, fourth] = fields;
  let invoke;
  switch (operation) {
    case 'budget':
      if (fields.length !== 2)
        throw new Error('Uso: budget <categoría> <monto>.');
      invoke = (app) =>
        app.defineBudget({
          category: first,
          amountCentavos: readAmount(second),
        });
      break;
    case 'add':
      if (fields.length !== 4 || !fourth.trim()) {
        throw new Error(
          'Uso: add <categoría> <monto> <AAAA-MM-DD> "<descripción>".',
        );
      }
      invoke = (app) =>
        app.registerExpense({
          category: first,
          amountCentavos: readAmount(second),
          date: third,
          description: fourth,
        });
      break;
    case 'list':
      if (fields.length < 1 || fields.length > 2) {
        throw new Error('Uso: list <AAAA-MM> [categoría].');
      }
      invoke = (app) => app.listExpenses({ month: first, category: second });
      break;
    case 'summary':
      if (fields.length !== 1) throw new Error('Uso: summary <AAAA-MM>.');
      invoke = (app) => app.monthlySummary({ month: first });
      break;
    default:
      throw new Error('Comando desconocido. Consulta npm start -- --help.');
  }

  return { operation, format, invoke };
}

module.exports = { parseCommand, usage };
