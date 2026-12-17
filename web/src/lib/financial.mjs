const MAX_AMOUNT = 1_000_000_000;
const MIN_AMOUNT = 0.01;

/**
 * Match the database's numeric(12, 2) amount precision before saving.
 * A tiny tolerance accommodates normal IEEE-754 representation noise.
 */
export function validateCurrencyAmount(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0 || amount > MAX_AMOUNT) {
    return "Enter a valid positive amount.";
  }
  if (amount < MIN_AMOUNT) {
    return "Enter an amount of at least ₹0.01.";
  }
  const rounded = Math.round((amount + Number.EPSILON) * 100) / 100;
  if (Math.abs(amount - rounded) > 1e-7) {
    return "Use no more than two decimal places.";
  }
  return null;
}

export function amountToMinorUnits(amount) {
  const error = validateCurrencyAmount(amount);
  if (error) throw new RangeError(error);
  return BigInt(Math.round((amount + Number.EPSILON) * 100));
}

function divideAndRoundPositive(numerator, denominator) {
  return (numerator + denominator / 2n) / denominator;
}

export function monthlyEquivalentMinorUnits(amount, cycle) {
  const amountMinor = amountToMinorUnits(amount);
  if (cycle === "Monthly") return amountMinor;
  if (cycle === "Yearly") return divideAndRoundPositive(amountMinor, 12n);
  throw new TypeError("Unsupported subscription billing cycle.");
}

export function sumMonthlyEquivalentMinorUnits(items) {
  if (!Array.isArray(items)) throw new TypeError("Subscriptions must be an array.");
  return items.reduce((sum, item) => {
    if (item.status === "Cancelled") return sum;
    return sum + monthlyEquivalentMinorUnits(item.amount, item.cycle);
  }, 0n);
}

export function annualizedSpendMinorUnits(items) {
  if (!Array.isArray(items)) throw new TypeError("Subscriptions must be an array.");
  return items.reduce((sum, item) => {
    if (item.status === "Cancelled") return sum;
    const amountMinor = amountToMinorUnits(item.amount);
    if (item.cycle === "Monthly") return sum + amountMinor * 12n;
    if (item.cycle === "Yearly") return sum + amountMinor;
    throw new TypeError("Unsupported subscription billing cycle.");
  }, 0n);
}

export function formatInrMinorUnits(value) {
  if (typeof value !== "bigint") throw new TypeError("Money values must be integer minor units.");
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const rupees = absolute / 100n;
  const paise = (absolute % 100n).toString().padStart(2, "0");
  const formattedRupees = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(rupees);
  return `₹${negative ? "-" : ""}${formattedRupees}${paise === "00" ? "" : `.${paise}`}`;
}
