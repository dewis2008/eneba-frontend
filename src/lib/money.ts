export function formatMinorMoney(amountMinor: number, currency: string): string {
  const formatter = new Intl.NumberFormat("en", { style: "currency", currency });
  const fractionDigits = formatter.resolvedOptions().maximumFractionDigits ?? 2;

  return formatter.format(amountMinor / 10 ** fractionDigits);
}
