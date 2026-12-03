import { resolve } from 'node:path';

export function loadConfig(overrides = {}) {
  const storageType = (overrides.storageType ?? process.env.STORAGE_TYPE ?? 'json').toLowerCase();
  const dataFilePath = resolve(
    overrides.dataFilePath ?? process.env.DATA_FILE_PATH ?? './data/expenses.json'
  );
  const outputFormat = (
    overrides.outputFormat ??
    process.env.OUTPUT_FORMAT ??
    'text'
  ).toLowerCase();

  return {
    storageType,
    dataFilePath,
    outputFormat,
  };
}
