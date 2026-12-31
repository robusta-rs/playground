import "monaco-editor/editor/contrib/hover/browser/hoverContribution";
import { languages } from "monaco-editor/editor/editor.api";
import { conf as javaConfiguration } from "monaco-editor/languages/definitions/java/java";
import { jsonDefaults } from "monaco-editor/language/json/monaco.contribution";
import robustaSchema from "@robusta/robusta.schema.json?url";

const robustaSchemaUri = new URL(robustaSchema, import.meta.url).href;

// Monaco's own Java registration also loads a tokenizer, which can replace Shiki's.
languages.register({ id: "java" });
languages.setLanguageConfiguration("java", javaConfiguration);

jsonDefaults.setDiagnosticsOptions({
  enableSchemaRequest: true,
  schemas: [
    {
      uri: "robusta://formatter.schema.json",
      fileMatch: ["formatter.json"],
      schema: { $ref: `${robustaSchemaUri}#/definitions/FormatConfig` },
    },
  ],
});
