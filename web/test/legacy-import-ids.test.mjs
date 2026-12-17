import test from "node:test";
import assert from "node:assert/strict";
import { createLegacyImportIds } from "../src/lib/legacy-import-ids.mjs";

const record = {
  name: "Cloud storage",
  category: "Productivity",
  amount: 499.5,
  cycle: "Monthly",
  nextRenewal: "2027-01-15",
  lastUsed: "2026-12-10",
  status: "Active",
};

test("generates stable IDs for the same user and legacy payload", () => {
  const first = createLegacyImportIds("user-a", [record]);
  const retry = createLegacyImportIds("user-a", [record]);

  assert.deepEqual(retry, first);
  assert.match(first[0], /^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});

test("keeps identical subscriptions distinct within one import", () => {
  const ids = createLegacyImportIds("user-a", [record, record]);

  assert.equal(ids.length, 2);
  assert.notEqual(ids[0], ids[1]);
  assert.deepEqual(createLegacyImportIds("user-a", [record, record]), ids);
});

test("scopes IDs to the authenticated user", () => {
  assert.notEqual(
    createLegacyImportIds("user-a", [record])[0],
    createLegacyImportIds("user-b", [record])[0],
  );
});

test("changes the ID when subscription content changes", () => {
  assert.notEqual(
    createLegacyImportIds("user-a", [record])[0],
    createLegacyImportIds("user-a", [{ ...record, amount: 599.5 }])[0],
  );
});

test("rejects missing users and non-array records", () => {
  assert.throws(() => createLegacyImportIds("", [record]), /authenticated user ID/);
  assert.throws(() => createLegacyImportIds("user-a", null), /must be an array/);
});
