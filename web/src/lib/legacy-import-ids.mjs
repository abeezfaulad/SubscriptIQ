import { createHash } from "node:crypto";

const NAMESPACE = "subscriptiq:legacy-import:v1";

/**
 * Create deterministic, account-scoped UUIDs for imported legacy rows.
 *
 * Each identical record receives an occurrence number, so two intentionally
 * identical subscriptions in one legacy payload remain two distinct rows.
 * Replaying the same payload produces the same IDs and lets PostgreSQL's
 * primary-key conflict handling safely skip rows already imported.
 */
export function createLegacyImportIds(userId, records) {
  if (typeof userId !== "string" || userId.length === 0) {
    throw new TypeError("A valid authenticated user ID is required.");
  }
  if (!Array.isArray(records)) {
    throw new TypeError("Legacy import records must be an array.");
  }

  const occurrences = new Map();

  return records.map((record) => {
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      throw new TypeError("Legacy import records must be objects.");
    }

    const canonicalRecord = JSON.stringify([
      record.name.trim(),
      record.category.trim(),
      record.amount,
      record.cycle,
      record.nextRenewal,
      record.lastUsed || "",
      record.status,
    ]);

    const occurrence = occurrences.get(canonicalRecord) ?? 0;
    occurrences.set(canonicalRecord, occurrence + 1);

    const digest = createHash("sha256")
      .update(NAMESPACE)
      .update("\0")
      .update(userId)
      .update("\0")
      .update(canonicalRecord)
      .update("\0")
      .update(String(occurrence))
      .digest();

    const bytes = Buffer.from(digest.subarray(0, 16));
    // UUIDv8 layout: deterministic application-defined bits with RFC variant.
    bytes[6] = (bytes[6] & 0x0f) | 0x80;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    const hex = bytes.toString("hex");
    return [
      hex.slice(0, 8),
      hex.slice(8, 12),
      hex.slice(12, 16),
      hex.slice(16, 20),
      hex.slice(20, 32),
    ].join("-");
  });
}
