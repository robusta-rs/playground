import { computed, ref } from "vue";
import type { HighlighterCore } from "shiki/core";

// Global HTML highlighter instance - loaded lazily.
let highlighterPromise: Promise<HighlighterCore> | undefined;
const isLoading = ref(false);
const isLoaded = ref(false);

export async function createHighlighterInstance(): Promise<HighlighterCore> {
  const [
    { createHighlighterCore },
    { createJavaScriptRegexEngine },
    { highlightThemes },
    langJava,
    langJson,
  ] = await Promise.all([
    import("shiki/core"),
    import("shiki/engine/javascript"),
    import("./highlight-themes"),
    import("shiki/langs/java.mjs"),
    import("shiki/langs/json.mjs"),
  ]);

  return createHighlighterCore({
    themes: highlightThemes,
    langs: [langJava.default, langJson.default],
    engine: createJavaScriptRegexEngine(),
  });
}

export function createHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    isLoading.value = true;
    highlighterPromise = createHighlighterInstance()
      .then((highlighter) => {
        isLoaded.value = true;
        return highlighter;
      })
      .catch((error) => {
        highlighterPromise = undefined;
        throw error;
      })
      .finally(() => {
        isLoading.value = false;
      });
  }
  return highlighterPromise;
}

// Export reactive state for components to check loading status
export const shikiLoading = computed(() => isLoading.value);
export const shikiLoaded = computed(() => isLoaded.value);

export type ShikiLang = "java" | "json";

export async function highlight(code: string, lang: ShikiLang): Promise<string> {
  try {
    const highlighter = await createHighlighter();
    return highlighter.codeToHtml(code, {
      lang,
      themes: { light: "robusta-light", dark: "robusta-dark" },
      transformers: [
        {
          name: "add-style",
          pre(node) {
            this.addClassToHast(node, "!bg-transparent p-2");
          },
        },
      ],
    });
  } catch (error) {
    console.warn("Failed to load Shiki highlighter:", error);
    // Fallback to plain text with basic styling
    return `<pre class="!bg-transparent p-2"><code>${escapeHtml(code)}</code></pre>`;
  }
}

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
