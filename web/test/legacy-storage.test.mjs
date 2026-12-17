import test from "node:test";
import assert from "node:assert/strict";
import { parseLegacySubscriptions } from "../src/lib/legacy-storage.mjs";

const valid = {
  name: "Streaming",
  category: "Entertainment",
  amount: 499,
  cycle: "Monthly",
  nextRenewal: "2027-01-10",
  lastUsed: "",
  status: "Active",
};

test("accepts valid legacy records", () => {
  const result = parseLegacySubscriptions(JSON.stringify([valid]));
  assert.equal(result.ok, true);
  assert.deepEqual(result.records, [valid]);
});

test("rejects malformed JSON and unsupported top-level values", () => {
  assert.equal(parseLegacySubscriptions("{").ok, false);
  assert.equal(parseLegacySubscriptions(JSON.stringify({ records: [valid] })).ok, false);
  assert.equal(parseLegacySubscriptions("[]").ok, false);
});

test("excludes seeded demo rows without discarding personal rows", () => {
  const result = parseLegacySubscriptions(JSON.stringify([{ ...valid, id: "demo-1" }, valid]));
  assert.equal(result.ok, true);
  assert.deepEqual(result.records, [valid]);
});

test("rejects invalid dates, amounts, statuses, and malformed rows", () => {
  for (const row of [
    { ...valid, nextRenewal: "2027-02-30" },
    { ...valid, amount: Number.NaN },
    { ...valid, amount: 0 },
    { ...valid, status: "Unknown" },
    null,
  ]) {
    assert.equal(parseLegacySubscriptions(JSON.stringify([row])).ok, false);
  }
});

test("enforces both the legacy payload and import batch limits", () => {
  assert.equal(parseLegacySubscriptions(JSON.stringify(Array(501).fill(valid))).ok, false);
  assert.equal(parseLegacySubscriptions(JSON.stringify(Array(251).fill(valid))).ok, false);
});
