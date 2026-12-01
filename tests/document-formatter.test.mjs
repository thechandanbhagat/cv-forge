import test from "node:test";
import assert from "node:assert/strict";
import {
  CVDataSchema,
  formatCVAsMarkdown
} from "../build/lib/document-generator.js";
import { sampleCvData } from "./fixtures.mjs";

test("CVDataSchema accepts valid CV payloads and rejects missing fields", () => {
  const valid = CVDataSchema.safeParse(sampleCvData);
  assert.equal(valid.success, true);

  const invalid = CVDataSchema.safeParse({ summary: "incomplete" });
  assert.equal(invalid.success, false);
});

test("formatCVAsMarkdown includes core CV sections", () => {
  const markdown = formatCVAsMarkdown(sampleCvData);

  assert.match(markdown, /^# Alex Example/m);
  assert.match(markdown, /## Professional Summary/);
  assert.match(markdown, /## Skills/);
  assert.match(markdown, /## Experience/);
  assert.match(markdown, /## Education/);
  assert.match(markdown, /## Projects/);
});
