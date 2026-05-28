/**
 * Безопасное форматирование числа.
 * PostgreSQL возвращает DECIMAL как строку, поэтому .toFixed() падает.
 * Эта функция сначала конвертирует значение в число.
 */
export function safeToFixed(value, decimals = 0) {
  const num = Number(value)
  if (isNaN(num)) return '0'
  return num.toFixed(decimals)
}

/**
 * Безопасное получение числа из значения БД
 */
export function toNumber(value, defaultValue = 0) {
  const num = Number(value)
  return isNaN(num) ? defaultValue : num
}
