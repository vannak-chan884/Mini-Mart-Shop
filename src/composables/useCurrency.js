// src/composables/useCurrency.js
// Usage:
//   const { formatUSD, formatKHR, toKHR } = useCurrency()
//   formatUSD(1.5)      → "$1.50"
//   formatUSD(0)        → "$0.00"
//   formatKHR(6200)     → "6,200 ៛"
//   toKHR(1.5, 4100)    → 6150  (convert USD → KHR)

export function useCurrency() {
  /**
   * Format a USD amount → "$1.50"
   */
  function formatUSD(amount) {
    const num = Number(amount)
    if (isNaN(num)) return '$0.00'
    return '$' + num.toFixed(2)
  }

  /**
   * Format a KHR amount → "6,200 ៛"
   */
  function formatKHR(amount) {
    const num = Math.round(Number(amount))
    if (isNaN(num)) return '0 ៛'
    return num.toLocaleString('en-US') + ' ៛'
  }

  /**
   * Convert USD to KHR
   * @param {number} usd - Amount in USD
   * @param {number} rate - Exchange rate (default 4100)
   */
  function toKHR(usd, rate = 4100) {
    return Math.round(Number(usd) * rate)
  }

  /**
   * Format USD + show KHR equivalent
   * e.g. "$5.00 (20,500 ៛)"
   */
  function formatDual(usd, rate = 4100) {
    return `${formatUSD(usd)} (${formatKHR(toKHR(usd, rate))})`
  }

  return { formatUSD, formatKHR, toKHR, formatDual }
}