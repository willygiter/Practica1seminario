export function createSetBudgetInput({ category, monthlyAmount }) {
  return { category, monthlyAmount };
}

export function createRegisterExpenseInput({ amount, category, date, description, referenceDate }) {
  return { amount, category, date, description, referenceDate };
}

export function createListExpensesInput({ month, category = null }) {
  return { month, category };
}

export function createMonthlySummaryInput({ month }) {
  return { month };
}

export function toExpenseDTO(expense) {
  return {
    id: expense.id,
    amount: expense.amount,
    category: expense.category,
    date: expense.date,
    description: expense.description,
  };
}
