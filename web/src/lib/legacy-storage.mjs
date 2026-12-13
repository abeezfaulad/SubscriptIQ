const STATUSES = new Set(["Active", "Trial", "Past due", "Cancelled"]);
const CYCLES = new Set(["Monthly", "Yearly"]);

export function parseLegacySubscriptions(raw) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, message: "The previous browser data is not valid JSON. The original copy has been kept." };
  }

  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 500) {
    return { ok: false, message: "The previous browser data contains unsupported records. The original copy has been kept." };
  }

  const records = parsed.filter((value) => {
    if (value && typeof value === "object" && typeof value.id === "string" && value.id.startsWith("demo-")) return false;
    return true;
  });

  if (records.length > 250 || !records.every(isValidRecord)) {
    return { ok: false, message: "The previous browser data contains unsupported records. The original copy has been kept." };
  }

  return { ok: true, records };
}

function isValidRecord(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return typeof value.name === "string" && value.name.trim().length > 0 && value.name.trim().length <= 80 &&
    typeof value.category === "string" && value.category.trim().length > 0 && value.category.trim().length <= 60 &&
    typeof value.amount === "number" && Number.isFinite(value.amount) && value.amount > 0 && value.amount <= 1_000_000_000 &&
    CYCLES.has(value.cycle) && isDate(value.nextRenewal) &&
    typeof value.lastUsed === "string" && (value.lastUsed === "" || isDate(value.lastUsed)) &&
    STATUSES.has(value.status);
}

function isDate(value) {
  if (typeof value !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
