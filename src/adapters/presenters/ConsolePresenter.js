import { ALERT_THRESHOLD_PERCENT, MAX_EXPENSE_AMOUNT, OWNER_NAME } from '../../domain/rules.js';

export class ConsolePresenter {
  constructor(defaultFormat = 'text') {
    this.defaultFormat = this.#normalizeFormat(defaultFormat);
  }

  #normalizeFormat(format) {
    const value = (format ?? this.defaultFormat).toLowerCase();
    if (value !== 'text' && value !== 'json') {
      throw new Error(`Formato inválido "${format}". Usa "text" o "json".`);
    }
    return value;
  }

  setFormat(format) {
    this.defaultFormat = this.#normalizeFormat(format);
  }

  #headerLines(title) {
    return [
      `=== ${title} ===`,
      `Sistema de Control de Gastos | Titular: ${OWNER_NAME} | Umbral: ${ALERT_THRESHOLD_PERCENT}% | Máx/gasto: ${MAX_EXPENSE_AMOUNT} Bs`,
    ];
  }

  presentSetBudget(result, format) {
    const activeFormat = this.#normalizeFormat(format);
    if (activeFormat === 'json') {
      return JSON.stringify({ ok: true, owner: OWNER_NAME, data: result }, null, 2);
    }

    return [
      ...this.#headerLines('Presupuesto Definido'),
      `Categoría         : ${result.category}`,
      `Presupuesto mensual: ${result.monthlyAmount.toFixed(2)} Bs`,
    ].join('\n');
  }

  presentRegisterExpense(result, format) {
    const activeFormat = this.#normalizeFormat(format);
    if (activeFormat === 'json') {
      return JSON.stringify({ ok: true, owner: OWNER_NAME, data: result }, null, 2);
    }

    const lines = [
      ...this.#headerLines('Gasto Registrado'),
      `ID          : ${result.expense.id}`,
      `Fecha       : ${result.expense.date}`,
      `Categoría   : ${result.expense.category}`,
      `Monto       : ${result.expense.amount.toFixed(2)} Bs`,
      `Descripción : ${result.expense.description}`,
      `Acumulado (${result.month}): ${result.totalCategorySpent.toFixed(2)} Bs` +
        (result.categoryBudget != null
          ? ` / ${result.categoryBudget.toFixed(2)} Bs (${result.percentageUsed.toFixed(2)}%)`
          : ' (sin presupuesto definido)'),
      `Estado      : ${result.categoryStatus}`,
    ];

    if (result.alert) {
      lines.push(
        `ALERTA [${result.alert}]: Has alcanzado el ${result.percentageUsed.toFixed(2)}% del presupuesto (umbral: ${result.alertThresholdPercent}%).`
      );
    }

    return lines.join('\n');
  }

  presentListExpenses(result, format) {
    const activeFormat = this.#normalizeFormat(format);
    if (activeFormat === 'json') {
      return JSON.stringify({ ok: true, owner: OWNER_NAME, data: result }, null, 2);
    }

    const filterLabel = result.categoryFilter ? ` | Categoría: ${result.categoryFilter}` : '';
    const lines = [...this.#headerLines(`Gastos de ${result.month}${filterLabel}`)];

    if (result.expenses.length === 0) {
      lines.push('No se encontraron gastos registrados para este criterio.');
      return lines.join('\n');
    }

    for (const item of result.expenses) {
      lines.push(
        `- [${item.date}] ${item.category.padEnd(15)} | ${item.amount.toFixed(2).padStart(7)} Bs | ${item.description}`
      );
    }

    lines.push(`Total (${result.count} gastos): ${result.totalAmount.toFixed(2)} Bs`);
    return lines.join('\n');
  }

  presentMonthlySummary(result, format) {
    const activeFormat = this.#normalizeFormat(format);
    if (activeFormat === 'json') {
      return JSON.stringify({ ok: true, owner: OWNER_NAME, data: result }, null, 2);
    }

    const lines = [...this.#headerLines(`Resumen Mensual (${result.month})`)];

    for (const row of result.categories) {
      const budgetText = row.budget != null ? `${row.budget.toFixed(2)} Bs` : 'N/D';
      const remainingText = row.remaining != null ? `${row.remaining.toFixed(2)} Bs` : 'N/D';
      const pctText = row.percentageUsed != null ? `${row.percentageUsed.toFixed(2)}%` : '-';
      lines.push(
        `- ${row.category.padEnd(15)} | Gastado: ${row.totalSpent.toFixed(2).padStart(7)} Bs | Presup.: ${budgetText.padStart(10)} | Restante: ${remainingText.padStart(10)} | Uso: ${pctText.padStart(7)} | Estado: ${row.status}`
      );
    }

    lines.push(`Total gastado en el mes: ${result.totalSpent.toFixed(2)} Bs`);
    return lines.join('\n');
  }

  presentError(error, format) {
    const activeFormat = this.#normalizeFormat(format);
    const message = error instanceof Error ? error.message : String(error);

    if (activeFormat === 'json') {
      return JSON.stringify({ ok: false, owner: OWNER_NAME, error: message }, null, 2);
    }

    return [...this.#headerLines('Error de Validación'), `ERROR: ${message}`].join('\n');
  }
}
