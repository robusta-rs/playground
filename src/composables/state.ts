import { useDark } from "@vueuse/core";
import { ref } from "vue";

export const dark = useDark();
export const editorValue = ref("");

// Enabled lint rules
export const enabledLintRules = ref<string[]>([]);
