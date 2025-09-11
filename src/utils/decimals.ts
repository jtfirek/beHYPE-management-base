/**
 * Converts amount from 8 decimals (HyperCore format) to 18 decimals (EVM format)
 * @param amount8Decimals Amount in 8 decimals
 * @returns Amount in 18 decimals
 */
export function convertFrom8To18Decimals(amount8Decimals: bigint): bigint {
  return amount8Decimals * 10000000000n; // 1e10
}

/**
 * Converts amount from 18 decimals (EVM format) to 8 decimals (HyperCore format)
 * @param amount18Decimals Amount in 18 decimals
 * @returns Amount in 8 decimals
 */
export function convertFrom18To8Decimals(amount18Decimals: bigint): bigint {
  return amount18Decimals / 10000000000n; // 1e10
}

/**
 * Truncates amount to be divisible by 1e10 (precision requirement)
 * @param amount Amount to truncate
 * @returns Truncated amount divisible by 1e10
 */
export function truncateToPrecision(amount: bigint): bigint {
  const precisionDivisor = 10000000000n; // 1e10
  return (amount / precisionDivisor) * precisionDivisor;
}
