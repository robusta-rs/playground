import assert from "node:assert/strict";
import { test } from "node:test";
import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import java from "shiki/langs/java.mjs";
import { highlightThemes } from "../src/utils/highlight-themes.ts";
import { alignDiagnosticSource } from "../src/utils/diagnostic-codeframe.ts";

test("code-frame excerpts retain block-comment and text-block context", async () => {
  const highlighter = await createHighlighterCore({
    themes: highlightThemes,
    langs: [java],
    engine: createJavaScriptRegexEngine(),
  });
  try {
    const source = '/*\ncomment\nreturn true; // TODO\n*/\nString value = """\nreturn true;\n""";';
    const full = highlighter.codeToTokens(source, {
      lang: "java",
      themes: { light: "robusta-light", dark: "robusta-dark" },
    }).tokens;
    for (const lineNumber of [3, 6]) {
      const sourceTokens = full[lineNumber - 1]!;
      const text = sourceTokens.map((token) => token.content).join("");
      const aligned = alignDiagnosticSource(`,-> ${text}`, sourceTokens)!;
      assert.equal(aligned.gutter, ",-> ");
      assert.deepEqual(aligned.tokens, sourceTokens);
      assert.equal(
        aligned.gutter + aligned.tokens.map((token) => token.content).join(""),
        `,-> ${text}`,
      );
      const isolated = highlighter.codeToTokens(text, {
        lang: "java",
        themes: { light: "robusta-light", dark: "robusta-dark" },
      }).tokens[0]!;
      assert.notDeepEqual(
        sourceTokens.map((token) => token.htmlStyle),
        isolated.map((token) => token.htmlStyle),
      );
    }
  } finally {
    highlighter.dispose();
  }
});

test("source-token alignment preserves expanded tabs and diagnostic gutters", () => {
  const aligned = alignDiagnosticSource('|     String x = "a   b";', [
    { content: "\tString", htmlStyle: { color: "red" } },
    { content: ' x = "a\tb";', htmlStyle: { color: "blue" } },
  ])!;
  assert.equal(aligned.gutter, "| ");
  assert.equal(aligned.tokens[0]!.htmlStyle?.color, "red");
  assert.equal(
    aligned.gutter + aligned.tokens.map((token) => token.content).join(""),
    '|     String x = "a   b";',
  );
  assert.equal(alignDiagnosticSource("truncated...", [{ content: "original source" }]), undefined);
});
