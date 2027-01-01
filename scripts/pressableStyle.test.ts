// NativeWind drops style={({ pressed }) => ...} on iPhone, so the button
// renders with no style at all. Use Press from components/ui/kit instead.

import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

test("no component passes a function as style", () => {
  const offenders = ["app", "components"].flatMap((dir) =>
    readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => join(dir, f))
      .filter((f) => /\bstyle=\{\s*(\([^)]*\)|\w+)\s*=>/.test(readFileSync(f, "utf8"))),
  );
  assert.deepEqual(offenders, []);
});
