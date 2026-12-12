import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Banned decorative patterns from .ux-profile.md (anti-slop).
const srcDir = join(__dirname);
const vueFiles = readdirSync(srcDir, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith(".vue"))
  .map((file) => join(srcDir, file));

const banned: Array<[string, RegExp]> = [
  ["glassmorphism (backdrop blur)", /backdrop-(?:blur|filter)/],
  ["blurred decorative blob", /rounded-full[^"]*\bblur-(?:sm|md|lg|xl|2xl|3xl)\b/],
  ["gradient text", /bg-clip-text/],
  ["conic gradient", /conic-gradient/],
  ["emoji as UI decoration", /[\u{1F300}-\u{1FAFF}]/u],
];

describe("design guardrails", () => {
  it.each(banned)("no %s in Vue components", (_name, pattern) => {
    const offenders = vueFiles
      .filter((file) => pattern.test(readFileSync(file, "utf8")))
      .map((file) => relative(srcDir, file));

    expect(offenders).toEqual([]);
  });
});
