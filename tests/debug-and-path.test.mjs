import test from "node:test";
import assert from "node:assert/strict";
import { isDebugEnabled } from "../build/lib/debug.js";
import { getDefaultOutputPath } from "../build/lib/output-path.js";

test("isDebugEnabled is off by default and on for explicit flags", () => {
  const previous = process.env.CV_FORGE_DEBUG;
  try {
    delete process.env.CV_FORGE_DEBUG;
    assert.equal(isDebugEnabled(), false);

    process.env.CV_FORGE_DEBUG = "1";
    assert.equal(isDebugEnabled(), true);

    process.env.CV_FORGE_DEBUG = "true";
    assert.equal(isDebugEnabled(), true);
  } finally {
    if (previous === undefined) {
      delete process.env.CV_FORGE_DEBUG;
    } else {
      process.env.CV_FORGE_DEBUG = previous;
    }
  }
});

test("getDefaultOutputPath uses DEFAULT_OUTPUT_PATH when set", () => {
  const previous = process.env.DEFAULT_OUTPUT_PATH;
  try {
    process.env.DEFAULT_OUTPUT_PATH = "/tmp/cv-forge-output";
    assert.equal(getDefaultOutputPath(), "/tmp/cv-forge-output");
  } finally {
    if (previous === undefined) {
      delete process.env.DEFAULT_OUTPUT_PATH;
    } else {
      process.env.DEFAULT_OUTPUT_PATH = previous;
    }
  }
});
