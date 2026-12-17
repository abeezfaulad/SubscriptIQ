import test from "node:test";
import assert from "node:assert/strict";
import { addDaysToDateOnly, dateOnlyDisplayParts, daysBetweenDateOnly, formatDateOnly, todayDateOnly } from "../src/lib/date-only.mjs";

test("uses the local calendar date rather than UTC date near midnight", () => {
  const justAfterLocalMidnight = new Date(2026, 11, 13, 0, 15, 0);
  assert.equal(todayDateOnly(justAfterLocalMidnight), "2026-12-13");
});

test("adds calendar days across month, year, and leap-day boundaries", () => {
  assert.equal(addDaysToDateOnly("2026-12-31", 1), "2027-01-01");
  assert.equal(addDaysToDateOnly("2024-02-28", 1), "2024-02-29");
  assert.equal(addDaysToDateOnly("2024-02-28", 2), "2024-03-01");
  assert.equal(addDaysToDateOnly("2024-03-01", -1), "2024-02-29");
});

test("calculates calendar differences independently of daylight-saving transitions", () => {
  assert.equal(daysBetweenDateOnly("2024-03-09", "2024-03-11"), 2);
  assert.equal(daysBetweenDateOnly("2024-11-02", "2024-11-04"), 2);
  assert.equal(daysBetweenDateOnly("2026-12-14", "2026-12-13"), -1);
});

test("rejects impossible dates and malformed date-only values", () => {
  assert.equal(daysBetweenDateOnly("2024-02-30", "2024-03-01"), null);
  assert.equal(daysBetweenDateOnly("2024-03-01T00:00:00Z", "2024-03-02"), null);
  assert.throws(() => addDaysToDateOnly("2026-02-30", 1), RangeError);
  assert.throws(() => addDaysToDateOnly("2026-02-01", 1.5), TypeError);
});

test("formats date-only values and renewal calendar parts", () => {
  assert.deepEqual(dateOnlyDisplayParts("2024-03-10"), { day: 10, month: "Mar" });
  assert.equal(formatDateOnly("not-a-date"), null);
  assert.match(formatDateOnly("2024-03-10") ?? "", /10/);
});
