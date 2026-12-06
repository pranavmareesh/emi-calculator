# Loan EMI Calculator

A small, self-contained loan EMI calculator built with React and Vite.

Enter a loan amount, annual interest rate and tenure to see the monthly EMI, total interest and total payment, plus a principal vs interest split.

## Features

- Inputs for amount, interest rate and tenure (years or months)
- Inline validation with clear messages, shown after a field is touched
- Live results that update as you type, and only when all inputs are valid
- Handles a 0% rate edge case without dividing by zero
- Indian-rupee formatting (`en-IN`), accessible labels and live-region results, dark-mode aware

## Run it

```bash
npm install
npm run dev      # start the dev server
npm test         # run unit tests for the EMI maths and validation
npm run build    # production build into dist/
```

Requires Node 18+.

## The formula

Standard reducing-balance EMI:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

- `P`: principal (loan amount)
- `r`: monthly rate = annual rate ÷ 12 ÷ 100
- `n`: tenure in months

Total payment = EMI × n, and total interest = total payment − P.
Example: ₹10,00,000 at 8.5% for 20 years gives an EMI of about ₹8,678.

## Validation rules

| Field | Rule |
| --- | --- |
| Amount | Required, ₹1,000 to ₹10,00,00,000 |
| Rate | Required, 0.1% to 50% per year |
| Tenure | Required, whole number, 1 month to 30 years |

Limits live in `LIMITS` in `src/emi.js` if you want to change them.

## Project layout

```
src/
  emi.js             Pure logic: EMI formula, validation, formatting
  emi.test.js        Vitest unit tests
  EmiCalculator.jsx  The React component (default export)
  main.jsx           Demo entry point
  styles.css         Styles (CSS variables, light and dark)
```

## Using the component elsewhere

Copy `emi.js`, `EmiCalculator.jsx` and the relevant styles into your app, then:

```jsx
import EmiCalculator from "./EmiCalculator";

<EmiCalculator />
```

## Deploying

`npm run build` produces a static `dist/` folder (uses relative asset paths), so it works on GitHub Pages, Netlify, Vercel or any static host.
