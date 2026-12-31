import { createGlobalState, useUrlSearchParams, watchDebounced } from "@vueuse/core";
import { computed, ref, shallowRef, toRaw, triggerRef, watch, watchEffect } from "vue";
import { editorValue, enabledLintRules } from "~/composables/state";
import { PLAYGROUND_DEMO_CODE } from "~/utils/constants";
import { toFormatterOptions, type FormatterConfig } from "~/utils/formatter-options";
import type { RobustaRunOptions } from "robusta-playground";

interface Options {
  run: RobustaRunOptions;
  formatter: FormatterConfig;
}

// Sync URL state with reactive state using VueUse
// All state is stored in the hash: #options=...&code=...&lintRules=...
// Servers limit the length of a query, and many Java classes are longer.
const urlParams = useUrlSearchParams<{
  options?: string;
  code?: string;
  lintRules?: string;
}>("hash-params", { removeFalsyValues: true });

// Another shared link opened in this tab changes only the hash, which loads nothing.
window.addEventListener("hashchange", () => window.location.reload());

// Initialize state from URL (runs synchronously at module load)
if (urlParams.lintRules) {
  enabledLintRules.value = urlParams.lintRules.split(",").filter(Boolean);
}
editorValue.value = urlParams.code || PLAYGROUND_DEMO_CODE;

export const loadingRobusta = ref(true);
const robustaPromise = import("robusta-playground")
  .then(({ Robusta }) => new Robusta())
  .finally(() => (loadingRobusta.value = false));

const defaultOptions: Options = {
  run: {
    lint: true,
    formatter: true,
  },
  formatter: {
    "line-width": 100,
    "indent-style": "space",
    "indent-width": 2,
    "after-closing-brace": "same-line",
    "chain-break-after": ["stream", "parallelStream"],
    "import-order": {
      sections: ["module", "type", "static"],
      groups: [["java", "javax"], "*"],
    },
    javadoc: false,
    "text-blocks": false,
    "line-ending": "lf",
    "insert-final-newline": true,
  },
};

const defaultOptionsSerialized = JSON.stringify(defaultOptions);

// Use the same defaults for older URLs.
function resolveOptions(saved?: Partial<Options>): Options {
  const options = structuredClone(defaultOptions);
  Object.assign(options.run, saved?.run);
  Object.assign(options.formatter, saved?.formatter);
  return options;
}

export const useRobusta = createGlobalState(async () => {
  const options = ref(
    resolveOptions(urlParams.options ? JSON.parse(urlParams.options) : undefined),
  );
  const robusta = await robustaPromise;
  const state = shallowRef(robusta);
  const error = ref("");

  const linterConfig = computed(() => {
    const rules = enabledLintRules.value;
    if (rules.length === 0) return {};
    return {
      categories: { correctness: "allow" },
      rules: Object.fromEntries(rules.map((rule) => [rule, "deny"])),
    };
  });

  function run() {
    const errors: unknown[] = [];
    const originalError = console.error;
    console.error = function (...msgs) {
      errors.push(...msgs);
      return originalError.apply(this, msgs);
    };
    try {
      robusta.run(editorValue.value, {
        run: toRaw(options.value.run),
        linter: { config: JSON.stringify(linterConfig.value) },
        formatter: toFormatterOptions(toRaw(options.value.formatter)),
      });
      // Reset error if successful
      error.value = "";
    } catch (caughtError) {
      console.error(caughtError);
      error.value = errors
        .map((value) => (value instanceof Error ? value.message : String(value)))
        .join("\n");
    }
    console.error = originalError;
    triggerRef(state);
  }
  watch([options, editorValue, enabledLintRules], run, { deep: true, immediate: true });

  // Sync enabled lint rules to URL (reactive, no debounce needed)
  watchEffect(() => {
    urlParams.lintRules =
      enabledLintRules.value.length > 0 ? enabledLintRules.value.join(",") : undefined;
  });

  // Sync options to URL (debounced since options can change frequently)
  watchDebounced(
    options,
    (opts) => {
      const serialized = JSON.stringify(opts);
      urlParams.options = serialized === defaultOptionsSerialized ? undefined : serialized;
    },
    { debounce: 1000, deep: true },
  );

  // Sync code to URL (debounced to avoid excessive updates while typing)
  watchDebounced(
    editorValue,
    (code) => {
      urlParams.code = code === PLAYGROUND_DEMO_CODE || !code ? undefined : code;
    },
    { debounce: 1000 },
  );

  // NOTE: do not free() on unmount. that hook is fired any time any consuming
  // component unmounts, which messes things up for other components.

  return { robusta: state, error, options };
});
