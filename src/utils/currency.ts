/** Format a whole-rupee amount as Indian currency, e.g. 1499 -> "₹1,499". */
export function formatInr(amount: number): string {
  // Intl may lack the en-IN grouping on some Android/Hermes builds; fall back
  // to a manual Indian grouping so prices always read correctly.
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${groupIndian(Math.round(amount))}`;
  }
}

/** Manual Indian digit grouping (lakh/crore style): 1234567 -> "12,34,567". */
export function groupIndian(value: number): string {
  const str = String(Math.abs(value));
  if (str.length <= 3) {
    return (value < 0 ? '-' : '') + str;
  }
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return (value < 0 ? '-' : '') + `${grouped},${last3}`;
}
