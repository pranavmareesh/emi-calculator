import { useMemo, useState } from "react";
import {
  calculateEmi,
  formatCurrency,
  toMonths,
  validate,
} from "./emi.js";

const DEFAULTS = {
  amount: "1000000",
  rate: "8.5",
  tenure: "20",
  tenureUnit: "years",
};

/**
 * Self-contained EMI calculator component.
 * Drop it into any React app: <EmiCalculator />
 */
export default function EmiCalculator() {
  const [values, setValues] = useState(DEFAULTS);
  const [touched, setTouched] = useState({});

  const errors = useMemo(() => validate(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  const result = useMemo(() => {
    if (!isValid) return null;
    return calculateEmi(
      Number(values.amount),
      Number(values.rate),
      toMonths(values.tenure, values.tenureUnit)
    );
  }, [values, isValid]);

  const update = (field) => (e) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));
  const showError = (field) => touched[field] && errors[field];

  const reset = () => {
    setValues(DEFAULTS);
    setTouched({});
  };

  const principal = Number(values.amount);
  const interestShare =
    result && result.totalPayment > 0
      ? (result.totalInterest / result.totalPayment) * 100
      : 0;

  return (
    <section className="emi" aria-labelledby="emi-title">
      <h1 id="emi-title">Loan EMI Calculator</h1>

      <form className="emi__form" noValidate onSubmit={(e) => e.preventDefault()}>
        <Field
          id="amount"
          label="Loan amount (₹)"
          error={showError("amount")}
        >
          <input
            id="amount"
            type="number"
            inputMode="decimal"
            min="1000"
            step="1000"
            value={values.amount}
            onChange={update("amount")}
            onBlur={blur("amount")}
            aria-invalid={Boolean(showError("amount"))}
            aria-describedby="amount-error"
          />
        </Field>

        <Field
          id="rate"
          label="Interest rate (% per year)"
          error={showError("rate")}
        >
          <input
            id="rate"
            type="number"
            inputMode="decimal"
            min="0.1"
            max="50"
            step="0.05"
            value={values.rate}
            onChange={update("rate")}
            onBlur={blur("rate")}
            aria-invalid={Boolean(showError("rate"))}
            aria-describedby="rate-error"
          />
        </Field>

        <Field id="tenure" label="Tenure" error={showError("tenure")}>
          <div className="emi__row">
            <input
              id="tenure"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={values.tenure}
              onChange={update("tenure")}
              onBlur={blur("tenure")}
              aria-invalid={Boolean(showError("tenure"))}
              aria-describedby="tenure-error"
            />
            <select
              aria-label="Tenure unit"
              value={values.tenureUnit}
              onChange={update("tenureUnit")}
            >
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
        </Field>

        <button type="button" className="emi__reset" onClick={reset}>
          Reset
        </button>
      </form>

      <div className="emi__results" aria-live="polite">
        {result ? (
          <>
            <div className="emi__primary">
              <span className="emi__label">Monthly EMI</span>
              <strong className="emi__value">{formatCurrency(result.emi)}</strong>
            </div>

            <dl className="emi__grid">
              <div>
                <dt>Principal</dt>
                <dd>{formatCurrency(principal)}</dd>
              </div>
              <div>
                <dt>Total interest</dt>
                <dd>{formatCurrency(result.totalInterest)}</dd>
              </div>
              <div>
                <dt>Total payment</dt>
                <dd>{formatCurrency(result.totalPayment)}</dd>
              </div>
            </dl>

            <div
              className="emi__bar"
              role="img"
              aria-label={`Interest is ${interestShare.toFixed(0)} percent of total payment`}
            >
              <span style={{ width: `${100 - interestShare}%` }} />
              <span className="emi__bar-interest" style={{ width: `${interestShare}%` }} />
            </div>
            <p className="emi__legend">
              <span className="dot dot--principal" /> Principal{" "}
              {(100 - interestShare).toFixed(0)}%
              <span className="dot dot--interest" /> Interest{" "}
              {interestShare.toFixed(0)}%
            </p>
          </>
        ) : (
          <p className="emi__placeholder">
            Fix the highlighted fields to see your EMI.
          </p>
        )}
      </div>
    </section>
  );
}

function Field({ id, label, error, children }) {
  return (
    <div className={`emi__field${error ? " emi__field--error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      <p id={`${id}-error`} className="emi__error" role="alert">
        {error || ""}
      </p>
    </div>
  );
}
