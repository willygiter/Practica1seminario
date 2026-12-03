export const OWNER_NAME = 'Roy Willians Cayo Berrios';
export const CARNET_SUFFIX = '71';

// Personalized business rules derived from carnet suffix 71 (D2 = 7, D1 = 1)
export const ALERT_THRESHOLD_PERCENT = 71; // 70 + D1
export const MAX_EXPENSE_AMOUNT = 800; // (D2 + 1) * 100

export const CATEGORIES = Object.freeze([
  'Alimentacion',
  'Transporte',
  'Vivienda',
  'Salud',
  'Entretenimiento',
]);

export const BUDGET_STATUS = Object.freeze({
  OK: 'OK',
  NEAR_LIMIT: 'CERCA DEL LÍMITE',
  EXCEEDED: 'EXCEDIDO',
  NO_BUDGET: 'SIN PRESUPUESTO',
});
