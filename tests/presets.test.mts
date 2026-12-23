import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import type { OxlintConfig } from "oxlint";

import { backend, combine, presets, react, tailwind } from "oxlint-presets";
import plugin from "oxlint-presets/plugin";

import { parseJsonc } from "../dist/jsonc.mjs";

const root = new URL("../", import.meta.url);
const oxlint = fileURLToPath(new URL("node_modules/.bin/oxlint", root));
const names = ["core", "react", "backend", "tailwind"] as const;
const lintedPresets: readonly LintedPreset[] = ["core", "react", "backend"];

type PresetName = (typeof names)[number];
type LintedPreset = Exclude<PresetName, "tailwind">;

interface OxlintDiagnostic {
  code: string;
}

const rawPreset = (name: PresetName): OxlintConfig => {
  return parseJsonc(readFileSync(new URL(`${name}.json`, root), "utf8")) as OxlintConfig;
};

/** Lints the given fixture paths with one preset and returns the reported rule codes. */
const lint = (preset: PresetName, targets: readonly string[]): string[] => {
  const config = fileURLToPath(new URL(`tests/configs/${preset}.json`, root));
  const paths = targets.map((target) => fileURLToPath(new URL(`tests/fixtures/${preset}/${target}`, root)));
  const result = spawnSync(oxlint, ["-f", "json", "-c", config, ...paths], { encoding: "utf8" });
  assert.equal(result.error, undefined, `oxlint failed to start: ${result.error?.message}`);
  const output = result.stdout.trim();

  assert.ok(output, result.stderr || "oxlint returned no diagnostics payload");

  const diagnostics = (JSON.parse(output) as { diagnostics: readonly OxlintDiagnostic[] }).diagnostics;

  return diagnostics.map((diagnostic) => diagnostic.code);
};

const expected: Record<LintedPreset, readonly string[]> = {
  core: ["in-house(array-newline)", "in-house(no-padded-delimiters)"],
  react: [
    "in-house(jsx-one-expression-per-line-inline-space)",
    "in-house(no-padded-delimiters)",
    "in-house(prefer-explicit-fragment)",
  ],
  backend: ["node(no-path-concat)", "in-house(no-padded-delimiters)"],
};

const clean: Record<LintedPreset, string> = {
  core: "clean.ts",
  react: "clean.tsx",
  backend: "clean.ts",
};

const violations: Record<LintedPreset, string> = {
  core: "violations.ts",
  react: "violations.tsx",
  backend: "violations.ts",
};

for (const preset of lintedPresets) {
  const codes = expected[preset];

  await test(`${preset} preset reports the rules it configures`, () => {
    const reported = lint(preset, [violations[preset]]);

    for (const code of codes) {
      assert.ok(reported.includes(code), `${preset} should report ${code}, got [${reported.join(", ")}]`);
    }
  });

  await test(`${preset} preset accepts a clean fixture`, () => {
    assert.deepEqual(lint(preset, [clean[preset]]), [], `${preset} should not report anything on ${clean[preset]}`);
  });
}

await test("react and backend inherit the core rules", () => {
  for (const preset of [react, backend]) {
    assert.ok(preset.rules);
    const arrayRule = preset.rules["in-house/array-newline"];

    assert.ok(Array.isArray(arrayRule));
    assert.equal(arrayRule[0], "warn");
    assert.equal(preset.rules["in-house/no-padded-delimiters"], "warn");
  }

  assert.ok(backend.plugins?.includes("node"));
  assert.ok(react.plugins?.includes("react"));
});

await test("presets are plain configs", () => {
  for (const preset of Object.values(presets)) {
    assert.equal("extends" in preset, false);
    assert.equal("$schema" in preset, false);
  }

  assert.deepEqual(Object.keys(presets), names);
});

await test("the shipped presets are strict JSON", () => {
  for (const name of names) {
    const source = readFileSync(fileURLToPath(new URL(`${name}.json`, root)), "utf8");

    assert.doesNotThrow(() => JSON.parse(source), `${name}.json should not contain comments or trailing commas`);
  }
});

await test("combine merges layers instead of replacing them", () => {
  const merged = combine(react, tailwind);

  assert.ok(merged.jsPlugins);
  assert.ok(merged.rules);
  assert.ok(merged.jsPlugins.includes("eslint-plugin-perfectionist"));
  assert.ok(merged.jsPlugins.includes("eslint-plugin-tailwindcss"));
  assert.equal(merged.rules["in-house/prefer-explicit-fragment"], "warn");
  assert.equal(merged.rules["better-tailwindcss/no-unknown-classes"], "error");

  assert.deepEqual(merged.env, {
    browser: true,
    es2024: true,
  });
});

await test("jsPlugins are absolute so object mode can resolve them", () => {
  for (const preset of Object.values(presets)) {
    assert.ok(preset.jsPlugins);

    for (const entry of preset.jsPlugins) {
      assert.ok(typeof entry === "string");
      assert.equal(entry.startsWith("."), false, `${entry} should have been made absolute`);
    }
  }

  const pluginPath = react.jsPlugins?.find((entry) => {
    return typeof entry === "string" && entry.endsWith("dist/plugin/index.mjs");
  });

  assert.ok(typeof pluginPath === "string" && pluginPath.startsWith("/"), "expected an absolute custom plugin path");
  assert.ok(existsSync(pluginPath), `${pluginPath} should exist`);
});

await test("the JSON presets only name rules the plugin defines", () => {
  const defined = new Set(Object.keys(plugin.rules).map((rule) => `in-house/${rule}`));

  for (const name of names) {
    for (const rule of Object.keys(rawPreset(name).rules ?? {})) {
      if (rule.startsWith("in-house/")) {
        assert.ok(defined.has(rule), `${name}.json names ${rule}, which the plugin does not define`);
      }
    }
  }

  assert.equal(plugin.meta.name, "in-house");
});

await test("relative jsPlugins entries resolve on disk", () => {
  for (const name of names) {
    for (const entry of rawPreset(name).jsPlugins ?? []) {
      if (typeof entry === "string" && entry.startsWith(".")) {
        assert.ok(existsSync(fileURLToPath(new URL(entry, root))), `${name}.json points at a missing ${entry}`);
      }
    }
  }
});
