/// <reference types="vite-plus/client" />

interface ImportMetaEnv {
  readonly ROBUSTA_COMMIT?: string;
}

declare module "monaco-editor/editor/editor.api" {
  export * from "monaco-editor";
}

declare module "monaco-editor/language/json/monaco.contribution" {
  export const jsonDefaults: import("monaco-editor").languages.json.LanguageServiceDefaults;
}

declare module "monaco-editor/languages/definitions/java/java" {
  export const conf: import("monaco-editor").languages.LanguageConfiguration;
}
