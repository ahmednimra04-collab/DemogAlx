const numberFormatter = new Intl.NumberFormat('en-US');

// ----------------------------------------------------------------------

export function fNumber(number) {
  const numericValue = Number(number);
  return Number.isFinite(numericValue) ? numberFormatter.format(numericValue) : '0';
}
