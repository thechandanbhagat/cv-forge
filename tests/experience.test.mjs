import test from "node:test";
import assert from "node:assert/strict";
import { calculateTotalExperience } from "../build/lib/experience.js";

test("calculateTotalExperience merges overlapping roles", () => {
  const years = calculateTotalExperience([
    { startDate: "2020-01-01", endDate: "2022-01-01" },
    { startDate: "2021-01-01", endDate: "2023-01-01" }
  ]);

  // Overlap from 2020-2023 is 3 years, not 4.
  assert.equal(years, 3);
});

test("calculateTotalExperience merges contiguous promotions at same company", () => {
  const years = calculateTotalExperience([
    { startDate: "2020-01-01", endDate: "2022-01-01" },
    { startDate: "2022-01-01", endDate: "2024-01-01" }
  ]);

  assert.equal(years, 4);
});

test("calculateTotalExperience returns 0 for empty input", () => {
  assert.equal(calculateTotalExperience([]), 0);
});
