import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("date-only renewal values stay stable across positive and negative UTC offsets", () => {
  const moduleUrl = new URL("../src/lib/date-only.mjs", import.meta.url).href;
  const script = `
    import { todayDateOnly, formatDateOnly, dateOnlyDisplayParts, daysBetweenDateOnly } from ${JSON.stringify(moduleUrl)};
    const instant = new Date("2026-12-13T00:30:00.000Z");
    console.log(JSON.stringify({
      today: todayDateOnly(instant),
      display: formatDateOnly("2026-12-13", "en-US"),
      parts: dateOnlyDisplayParts("2026-12-13", "en-US"),
      difference: daysBetweenDateOnly("2026-12-12", "2026-12-13"),
    }));
  `;

  const cases = [
    ["America/Los_Angeles", "2026-12-12"],
    ["Asia/Kolkata", "2026-12-13"],
    ["Pacific/Kiritimati", "2026-12-13"],
  ];

  for (const [timezone, expectedToday] of cases) {
    const output = execFileSync(process.execPath, ["--input-type=module", "-e", script], {
      encoding: "utf8",
      env: { ...process.env, TZ: timezone },
    }).trim();

    assert.deepEqual(JSON.parse(output), {
      today: expectedToday,
      display: "Dec 13, 2026",
      parts: { day: 13, month: "Dec" },
      difference: 1,
    }, `date-only behavior should remain stable in ${timezone}`);
  }
});
