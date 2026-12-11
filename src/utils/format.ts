const lkr = new Intl.NumberFormat("en-LK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 2500 -> "LKR 2,500.00" */
export function formatLKR(amount: number): string {
  return `LKR ${lkr.format(amount)}`;
}

