/**
 * Formats a number as Indian Rupees (INR)
 * @param amount - The amount to format
 * @param options - Formatting options
 * @returns Formatted currency string with ₹ symbol
 */
export function formatINR(
  amount: number,
  options: Intl.NumberFormatOptions = {}
): string {
  const defaultOptions: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
    ...options,
  };

  // For Indian locale, the formatter will automatically use ₹ symbol
  return new Intl.NumberFormat('en-IN', defaultOptions).format(amount);
}

/**
 * Formats a number with Indian number grouping (lakhs and crores)
 * @param number - The number to format
 * @returns Formatted string with Indian number grouping
 */
export function formatIndianNumber(
  number: number,
  decimals: number = 2
): string {
  return number.toLocaleString('en-IN', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
  });
}

/**
 * Formats a price with appropriate Indian units (Lakhs, Crores)
 * @param amount - The amount to format
 * @param decimals - Number of decimal places
 * @returns Formatted string with appropriate unit
 */
export function formatPriceWithUnit(
  amount: number,
  decimals: number = 2
): string {
  if (amount >= 10000000) {
    // Crores
    return `₹${(amount / 10000000).toFixed(decimals)} Cr`;
  } else if (amount >= 100000) {
    // Lakhs
    return `₹${(amount / 100000).toFixed(decimals)} L`;
  } else if (amount >= 1000) {
    // Thousands
    return `₹${(amount / 1000).toFixed(decimals)}K`;
  }
  return `₹${amount.toFixed(decimals)}`;
}

/**
 * Converts a number to Indian currency words
 * @param num - The number to convert
 * @returns The number in Indian currency words (e.g., "One Lakh Twenty Three Thousand Four Hundred Fifty Six")
 */
export function numberToIndianWords(num: number): string {
  const single = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen',
    'Eighteen', 'Nineteen'
  ];
  
  const tens = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
  ];

  function convertLessThanOneHundred(n: number): string {
    if (n < 20) return single[n];
    const ten = Math.floor(n / 10);
    const rest = n % 10;
    return tens[ten] + (rest ? ' ' + single[rest] : '');
  }

  function convertLessThanOneThousand(n: number): string {
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    let result = '';
    if (hundred > 0) {
      result += single[hundred] + ' Hundred';
    }
    if (rest > 0) {
      if (result) result += ' ';
      result += convertLessThanOneHundred(rest);
    }
    return result;
  }

  if (num === 0) return 'Zero';

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const remainder = num % 1000;

  let result = '';

  if (crore > 0) {
    result += convertLessThanOneHundred(crore) + ' Crore';
  }

  if (lakh > 0) {
    if (result) result += ' ';
    result += convertLessThanOneHundred(lakh) + ' Lakh';
  }

  if (thousand > 0) {
    if (result) result += ' ';
    result += convertLessThanOneHundred(thousand) + ' Thousand';
  }

  if (remainder > 0) {
    if (result) result += ' ';
    result += convertLessThanOneThousand(remainder);
  }

  return result;
}

// Backward compatibility aliases
export const formatKES = formatINR;
export const formatUSDT = (amount: number) => `${amount.toLocaleString('en-IN')} USDT`;
