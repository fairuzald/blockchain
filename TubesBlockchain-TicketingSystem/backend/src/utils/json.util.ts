/**
 * JSON utilities for handling BigInt serialization
 */

/**
 * Custom replacer function for JSON.stringify that handles BigInt
 * Usage: JSON.stringify(obj, bigIntReplacer, 2)
 */
export function bigIntReplacer(_key: string, value: any): any {
  if (typeof value === 'bigint') {
    return value.toString();
  }
  return value;
}

/**
 * Safe JSON.stringify that automatically handles BigInt
 * Usage: safeStringify(obj, 2)
 */
export function safeStringify(obj: any, space?: string | number): string {
  return JSON.stringify(obj, bigIntReplacer, space);
}

/**
 * Convert object with BigInt values to plain object with strings
 * Useful for logging or API responses
 */
export function bigIntToString<T extends Record<string, any>>(obj: T): any {
  return JSON.parse(JSON.stringify(obj, bigIntReplacer));
}

/**
 * Example usage:
 *
 * const data = {
 *   price: 3500000000000000000n,
 *   revenue: 100000000000000000000n,
 *   count: 10
 * };
 *
 * // Method 1: Custom replacer
 * console.log(JSON.stringify(data, bigIntReplacer, 2));
 *
 * // Method 2: Safe stringify
 * console.log(safeStringify(data, 2));
 *
 * // Method 3: Convert to plain object
 * console.log(bigIntToString(data));
 */
