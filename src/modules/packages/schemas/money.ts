/** Convert an INR amount (a number or decimal string) into integer paise. */
export function rupeesToPaise(amount: string | number): number {
  const value = typeof amount === "number" ? String(amount) : amount.trim();
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value);

  if (!match) {
    throw new RangeError("INR amount must be a non-negative value with at most two decimal places.");
  }

  const rupees = BigInt(match[1]);
  const paise = BigInt((match[2] ?? "").padEnd(2, "0"));
  const totalPaise = rupees * BigInt(100) + paise;

  if (totalPaise > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError("INR amount exceeds the safe integer paise range.");
  }

  return Number(totalPaise);
}

/** Format integer paise as an INR decimal string without floating-point arithmetic. */
export function paiseToRupees(paise: number): string {
  if (!Number.isSafeInteger(paise) || paise < 0) {
    throw new RangeError("Price must be a non-negative safe integer number of paise.");
  }

  const value = BigInt(paise);
  const rupees = value / BigInt(100);
  const remainder = String(value % BigInt(100)).padStart(2, "0");
  return `${rupees}.${remainder}`;
}

export function isValidPaise(value: number): boolean {
  return Number.isSafeInteger(value) && value >= 0;
}
