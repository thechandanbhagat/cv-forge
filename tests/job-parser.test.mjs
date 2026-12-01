import test from "node:test";
import assert from "node:assert/strict";
import { parseJobRequirements } from "../build/lib/job-parser.js";
import { sampleJobRequirements } from "./fixtures.mjs";

test("parseJobRequirements extracts skills, email, and hiring manager", () => {
  const parsed = parseJobRequirements(sampleJobRequirements);

  assert.equal(parsed.jobTitle, "Senior Frontend Engineer");
  assert.equal(parsed.company, "Globex");
  assert.ok(parsed.keySkills.includes("react"));
  assert.ok(parsed.keySkills.includes("typescript"));
  assert.deepEqual(parsed.contactEmails, ["careers@globex.example"]);
  assert.equal(parsed.hiringManagerName, "Jane Smith");
  assert.equal(parsed.experienceLevel, "senior");
});
