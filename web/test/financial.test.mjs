import test from "node:test";
import assert from "node:assert/strict";
import {
  amountToMinorUnits,
  annualizedSpendMinorUnits,
  formatInrMinorUnits,
  monthlyEquivalentMinorUnits,
  sumMonthlyEquivalentMinorUnits,
  validateCurrencyAmount,
} from "../src/lib/financial.mjs";

const monthly = (amount, overrides = {}) => ({
  amount,
  cycle: "Monthly",
  status: "Active",
  ...overrides,
});

const yearly = (amount, overrides = {}) => ({
  amount,
  cycle: "Yearly",
  status: "Active",
  ...overrides,
});

test("validates amounts against numeric(12, 2) input precision", () => {
  assert.equal(validateCurrencyAmount(0.01), null);
  assert.equal(validateCurrencyAmount(0.1 + 0.2), null);
  assert.equal(validateCurrencyAmount(1.005), "Use no more than two decimal places.");
  assert.equal(validateCurrencyAmount(0.001), "Enter an amount of at least ₹0.01.");
  assert.notEqual(validateCurrencyAmount(Number.NaN), null);
  assert.notEqual(validateCurrencyAmount(1_000_000_001), null);
});

test("converts currency amounts into integer minor units", () => {
  assert.equal(amountToMinorUnits(499.5), 49_950n);
  assert.equal(amountToMinorUnits(1.01), 101n);
  assert.throws(() => amountToMinorUnits(1.005), RangeError);
  assert.throws(() => amountToMinorUnits(0), RangeError);
});

test("calculates monthly equivalents without floating point accumulation", () => {
  assert.equal(monthlyEquivalentMinorUnits(99.99, "Monthly"), 9_999n);
  assert.equal(monthlyEquivalentMinorUnits(1200, "Yearly"), 10_000n);
  assert.equal(monthlyEquivalentMinorUnits(100, "Yearly"), 833n);
});

test("sums monthly equivalents and excludes cancelled subscriptions", () => {
  const total = sumMonthlyEquivalentMinorUnits([
    monthly(10.01),
    yearly(119.99),
    monthly(99, { status: "Cancelled" }),
  ]);
  assert.equal(total, 2_001n);
});

test("annualizes monthly and yearly billing using exact minor-unit sums", () => {
  const total = annualizedSpendMinorUnits([
    monthly(10.01),
    yearly(119.99),
    monthly(99, { status: "Cancelled" }),
  ]);
  assert.equal(total, 24_011n);
});

test("formats INR with grouped rupees and only meaningful paise", () => {
  assert.equal(formatInrMinorUnits(12_345_678n), "₹1,23,456.78");
  assert.equal(formatInrMinorUnits(12_300n), "₹123");
  assert.equal(formatInrMinorUnits(5n), "₹0.05");
  assert.throws(() => formatInrMinorUnits(5), TypeError);
});
