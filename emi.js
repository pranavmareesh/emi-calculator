/**
 * Pure EMI logic, kept separate from the UI so it is easy to test.
 */

export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, // 1 thousand to 10 crore
  rate: { min: 0.1, max: 50 }, // % per annum
  tenure: { min: 1, max: 360 }, // months (up to 30 years)
};

/**
 * Calculate EMI using the standard reducing-balance formula:
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * where r is the monthly rate (annualRate / 12 / 100) and n is months.
 *
 * @param {number} principal  Loan amount
 * @param {number} annualRate Interest rate, percent per annum
 * @param {number} months     Tenure in months
 * @returns {{ emi: number, totalPayment: number, totalInterest: number }}
 */
export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;

  // Zero-rate loans would divide by zero in the formula below.
  const emi =
    r === 0
      ? principal / months
      : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);

  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

/**
 * Validate raw string inputs from the form.
 * Returns an object of error messages keyed by field (empty if all valid).
 */
export function validate({ amount, rate, tenure, tenureUnit }) {
  const errors = {};

  const a = parseNumber(amount);
  if (amount === "" || a === null) {
    errors.amount = "Enter a loan amount.";
  } else if (a < LIMITS.amount.min || a > LIMITS.amount.max) {
    errors.amount = `Amount must be between ${LIMITS.amount.min.toLocaleString("en-IN")} and ${LIMITS.amount.max.toLocaleString("en-IN")}.`;
  }

  const r = parseNumber(rate);
  if (rate === "" || r === null) {
    errors.rate = "Enter an interest rate.";
  } else if (r < LIMITS.rate.min || r > LIMITS.rate.max) {
    errors.rate = `Rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;
  }

  const t = parseNumber(tenure);
  if (tenure === "" || t === null) {
    errors.tenure = "Enter a tenure.";
  } else if (!Number.isInteger(t)) {
    errors.tenure = "Tenure must be a whole number.";
  } else {
    const months = tenureUnit === "years" ? t * 12 : t;
    if (months < LIMITS.tenure.min || months > LIMITS.tenure.max) {
      errors.tenure = `Tenure must be between 1 month and ${LIMITS.tenure.max / 12} years.`;
    }
  }

  return errors;
}

/** Parse a string to a finite number, or null if it is not one. */
export function parseNumber(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function toMonths(tenure, unit) {
  const t = Number(tenure);
  return unit === "years" ? t * 12 : t;
}

export const formatCurrency = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
