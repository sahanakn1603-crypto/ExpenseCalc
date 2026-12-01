/**
 * Precision financial calculation utilities
 * Ensures two decimal precision and clean currency formatting
 */

export function roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount: number, currency: string = '₹'): string {
  const rounded = roundToTwo(Math.abs(amount));
  const parts = rounded.toFixed(2).split('.');
  // Add comma separators
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const formattedNumber = parts.join('.');

  if (amount < 0) {
    return `-${currency}${formattedNumber}`;
  }
  return `${currency}${formattedNumber}`;
}

export function formatCurrencySign(amount: number, currency: string = '₹'): {
  text: string;
  isPositive: boolean;
  isZero: boolean;
} {
  const rounded = roundToTwo(amount);
  if (Math.abs(rounded) < 0.01) {
    return {
      text: `${currency}0.00`,
      isPositive: false,
      isZero: true,
    };
  }
  if (rounded > 0) {
    return {
      text: `+${currency}${rounded.toFixed(2)}`,
      isPositive: true,
      isZero: false,
    };
  }
  return {
    text: `-${currency}${Math.abs(rounded).toFixed(2)}`,
    isPositive: false,
    isZero: false,
  };
}
