import test from "node:test";
import assert from "node:assert/strict";
import {
  generateCoverLetter,
  formatCoverLetterAsMarkdown
} from "../build/lib/cover-letter-generator.js";
import { parseJobRequirements } from "../build/lib/job-parser.js";
import { sampleJobRequirements, sampleUserProfile } from "./fixtures.mjs";

test("cover letter phrasing is deterministic for the same inputs", () => {
  const parsed = parseJobRequirements(sampleJobRequirements);
  const first = generateCoverLetter(sampleUserProfile, parsed, "Jane Smith");
  const second = generateCoverLetter(sampleUserProfile, parsed, "Jane Smith");

  assert.equal(first.content.opening, second.content.opening);
  assert.equal(first.content.closing, second.content.closing);
  assert.deepEqual(first.content.body, second.content.body);
});

test("cover letter markdown does not include CV section headings", () => {
  const parsed = parseJobRequirements(sampleJobRequirements);
  const coverLetter = generateCoverLetter(sampleUserProfile, parsed);
  const markdown = formatCoverLetterAsMarkdown(coverLetter);

  assert.match(markdown, /Alex Example/);
  assert.match(markdown, /Senior Frontend Engineer/);
  assert.doesNotMatch(markdown, /## Professional Summary/);
  assert.doesNotMatch(markdown, /## Skills/);
  assert.doesNotMatch(markdown, /## Experience/);
  assert.doesNotMatch(markdown, /## Education/);
});

test("cover letter experience years are not overcounted for promotions", () => {
  const parsed = parseJobRequirements(sampleJobRequirements);
  const coverLetter = generateCoverLetter(sampleUserProfile, parsed);

  // 2020-2024 contiguous roles should read as 4 years, not 6.
  assert.match(coverLetter.content.body[0], /In my 4 years of professional experience/);
});
