import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { pathToFileURL } from 'node:url';
import {
  ALERT_THRESHOLD_PERCENT,
  CATEGORIES,
  MAX_EXPENSE_AMOUNT,
  OWNER_NAME,
} from '../../domain/rules.js';
import { createAppContainer } from '../composition/container.js';

function printHelp() {
  console.log(`
Control de Gastos Personales - ${OWNER_NAME}
Categorías: ${CATEGORIES.join(', ')}
Reglas: Máximo por gasto = ${MAX_EXPENSE_AMOUNT} Bs | Umbral de alerta = ${ALERT_THRESHOLD_PERCENT}%

Uso interactivo:
  npm start

Uso por subcomandos:
  node src/infrastructure/cli/index.js budget set <categoria> <monto> [--format text|json]
  node src/infrastructure/cli/index.js expense add <monto> <categoria> <YYYY-MM-DD> <descripcion> [--format text|json]
  node src/infrastructure/cli/index.js expense list <YYYY-MM> [--category <categoria>] [--format text|json]
  node src/infrastructure/cli/index.js summary <YYYY-MM> [--format text|json]
  node src/infrastructure/cli/index.js help
`);
}

function parseFlags(args) {
  const positional = [];
  let format;
  let categoryFilter;
  let storageType;

  for (let i = 0; i < args.length; i += 1) {
    const token = args[i];
    if (token === '--format' && i + 1 < args.length) {
      format = args[++i];
    } else if (token === '--category' && i + 1 < args.length) {
      categoryFilter = args[++i];
    } else if (token === '--storage' && i + 1 < args.length) {
      storageType = args[++i];
    } else {
      positional.push(token);
    }
  }

  return { positional, format, categoryFilter, storageType };
}

async function runCommand(argv) {
  const { positional, format, categoryFilter, storageType } = parseFlags(argv);
  const { controller } = createAppContainer({
    ...(format ? { outputFormat: format } : {}),
    ...(storageType ? { storageType } : {}),
  });

  const [group, action, ...rest] = positional;

  if (group === 'help' || group === '--help' || group === '-h') {
    printHelp();
    return 0;
  }

  if (group === 'budget' && action === 'set') {
    const [category, monthlyAmount] = rest;
    const response = await controller.setBudget({ category, monthlyAmount }, format);
    console.log(response.output);
    return response.ok ? 0 : 1;
  }

  if (group === 'expense' && action === 'add') {
    const [amount, category, date, ...descriptionParts] = rest;
    const description = descriptionParts.join(' ');
    const response = await controller.registerExpense(
      { amount, category, date, description },
      format
    );
    console.log(response.output);
    return response.ok ? 0 : 1;
  }

  if (group === 'expense' && action === 'list') {
    const [month] = rest;
    const response = await controller.listExpenses({ month, category: categoryFilter }, format);
    console.log(response.output);
    return response.ok ? 0 : 1;
  }

  if (group === 'summary') {
    const month = action;
    const response = await controller.getMonthlySummary({ month }, format);
    console.log(response.output);
    return response.ok ? 0 : 1;
  }

  console.error('Comando no reconocido.');
  printHelp();
  return 1;
}

async function runInteractive() {
  const { controller, presenter, config } = createAppContainer();
  let currentFormat = config.outputFormat;
  const rl = createInterface({ input, output });

  console.log('==============================================================');
  console.log(`  Control de Gastos Personales | Titular: ${OWNER_NAME}`);
  console.log(
    `  Máximo/gasto: ${MAX_EXPENSE_AMOUNT} Bs | Umbral de alerta: ${ALERT_THRESHOLD_PERCENT}%`
  );
  console.log(`  Categorías: ${CATEGORIES.join(', ')}`);
  console.log(`  Almacenamiento: ${config.storageType} (${config.dataFilePath})`);
  console.log('==============================================================');

  try {
    let running = true;
    while (running) {
      console.log(`\n[Formato actual: ${currentFormat.toUpperCase()}]`);
      console.log('1. Definir presupuesto mensual');
      console.log('2. Registrar gasto');
      console.log('3. Listar gastos de un mes');
      console.log('4. Ver resumen mensual');
      console.log('5. Cambiar formato de salida (text / json)');
      console.log('0. Salir');

      const option = (await rl.question('\nElige una opción: ')).trim();

      if (option === '1') {
        console.log(`Categorías válidas: ${CATEGORIES.join(', ')}`);
        const category = await rl.question('Categoría: ');
        const monthlyAmount = await rl.question('Presupuesto mensual (Bs): ');
        const res = await controller.setBudget({ category, monthlyAmount }, currentFormat);
        console.log('\n' + res.output);
      } else if (option === '2') {
        console.log(`Categorías válidas: ${CATEGORIES.join(', ')}`);
        const amount = await rl.question('Monto (Bs): ');
        const category = await rl.question('Categoría: ');
        const date = await rl.question('Fecha (YYYY-MM-DD): ');
        const description = await rl.question('Descripción: ');
        const res = await controller.registerExpense(
          { amount, category, date, description },
          currentFormat
        );
        console.log('\n' + res.output);
      } else if (option === '3') {
        const month = await rl.question('Mes (YYYY-MM): ');
        const category = await rl.question('Filtrar por categoría (dejar vacío para todas): ');
        const res = await controller.listExpenses(
          { month, category: category.trim() || null },
          currentFormat
        );
        console.log('\n' + res.output);
      } else if (option === '4') {
        const month = await rl.question('Mes (YYYY-MM): ');
        const res = await controller.getMonthlySummary({ month }, currentFormat);
        console.log('\n' + res.output);
      } else if (option === '5') {
        currentFormat = currentFormat === 'text' ? 'json' : 'text';
        presenter.setFormat(currentFormat);
        console.log(`Formato cambiado a: ${currentFormat.toUpperCase()}`);
      } else if (option === '0') {
        running = false;
        console.log(`Hasta luego, ${OWNER_NAME}.`);
      } else {
        console.log('Opción no válida. Intenta nuevamente.');
      }
    }
  } finally {
    rl.close();
  }
}

export async function main(argv = process.argv.slice(2)) {
  if (argv.length === 0) {
    await runInteractive();
    return 0;
  }
  return runCommand(argv);
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  const exitCode = await main();
  process.exitCode = exitCode;
}
