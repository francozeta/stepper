import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// One variant per invocation to keep tool logs small. Export before stopping
// an ephemeral machine. The full JSON remains the source of truth.
const [file, variantName] = process.argv.slice(2);
assert(file && variantName, "Usage: node report-compact.mjs <report.json> <variant>");
const report = JSON.parse(readFileSync(file, "utf8"));
assert.equal(report.mode, "timing", "Compact timing reports require a timing-mode result");
const variant = report.variants[variantName];
assert(variant, "Unknown variant: " + variantName);
const fields = ["eventToCommitMs", "eventToNextPaintMs", "styleWindowMs", "styleAfterPaintMs"];
const roundValue = value => Number.isFinite(value) ? Math.round(value * 1000) / 1000 : null;
const rounds = variant.rounds.map(round => ({
  round: round.round,
  position: round.position,
  ...(round.error ? { error: round.error.slice(0, 200) } : {
    cursor: round.css?.cursorBoundary,
    samples: round.samples.map(sample => [
      sample.kind, ...fields.map(field => roundValue(sample[field])),
      sample.paintStatus, sample.longTasks.length,
    ]),
  }),
}));
const summary = { revision: report.sourceRevision, suite: report.suite, mode: report.mode, cpu: report.cpuRate, variant: variantName, fields: ["kind", ...fields, "paintStatus", "longTasks"], rounds };
console.log(JSON.stringify(summary));
