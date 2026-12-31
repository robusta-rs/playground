import assert from "node:assert/strict";
import { test } from "node:test";
import { toFormatterOptions } from "../src/utils/formatter-options.ts";

test("only the names of settings change to camel case, also in nested settings", () => {
  assert.deepEqual(
    toFormatterOptions({
      "line-width": 80,
      "chain-break-after": ["my-name"],
      "import-order": { groups: [["java", "javax"], "*"] },
      javadoc: { "comment-line-strategy": "single-line" },
    }),
    {
      lineWidth: 80,
      chainBreakAfter: ["my-name"],
      importOrder: { groups: [["java", "javax"], "*"] },
      javadoc: { commentLineStrategy: "single-line" },
    },
  );
});
