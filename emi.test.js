import { describe, it, expect } from "vitest";
import { calculateEmi, validate, toMonths } from "./emi.js";

describe("calculateEmi", () => {
  it("matches a known reference value (10 lakh, 8.5%, 20 years)", () => {
    const { emi, totalInterest } = calculateEmi(1000000, 8.5, 240);
    expect(emi).toBeCloseTo(8678.23, 1);
    expect(totalInterest).toBeCloseTo(emi * 240 - 1000000, 5);
  });

  it("handles a zero interest rate without NaN or Infinity", () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });

  it("total payment equals EMI times months", () => {
    const { emi, totalPayment } = calculateEmi(500000, 10, 60);
    expect(totalPayment).toBeCloseTo(emi * 60, 6);
  });

  it("single-month loan repays principal plus one month of interest", () => {
    const { emi } = calculateEmi(100000, 12, 1);
    expect(emi).toBeCloseTo(101000, 4);
  });
});

describe("validate", () => {
  const ok = { amount: "500000", rate: "9", tenure: "5", tenureUnit: "years" };

  it("accepts valid input", () => {
    expect(validate(ok)).toEqual({});
  });

  it("flags empty fields", () => {
    const errors = validate({ ...ok, amount: "", rate: "", tenure: "" });
    expect(Object.keys(errors).sort()).toEqual(["amount", "rate", "tenure"]);
  });

  it("flags out-of-range values", () => {
    expect(validate({ ...ok, amount: "10" }).amount).toBeTruthy();
    expect(validate({ ...ok, rate: "80" }).rate).toBeTruthy();
    expect(validate({ ...ok, rate: "0" }).rate).toBeTruthy();
    expect(validate({ ...ok, tenure: "31" }).tenure).toBeTruthy();
  });

  it("flags non-numeric and fractional tenure", () => {
    expect(validate({ ...ok, amount: "abc" }).amount).toBeTruthy();
    expect(validate({ ...ok, tenure: "2.5" }).tenure).toBeTruthy();
  });

  it("applies tenure limits in months when unit is months", () => {
    expect(validate({ ...ok, tenure: "360", tenureUnit: "months" })).toEqual({});
    expect(validate({ ...ok, tenure: "361", tenureUnit: "months" }).tenure).toBeTruthy();
  });
});

describe("toMonths", () => {
  it("converts years to months", () => {
    expect(toMonths("2", "years")).toBe(24);
    expect(toMonths("18", "months")).toBe(18);
  });
});
