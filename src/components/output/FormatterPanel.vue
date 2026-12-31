<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { ref } from "vue";
import CopyContainer from "~/components/CopyContainer.vue";
import MonacoEditor from "~/components/MonacoEditor.vue";
import { useRobusta } from "~/composables/robusta";
import { useTextDraft } from "~/composables/text-draft";
import OutputPreview from "./OutputPreview.vue";

const { robusta, error, options } = await useRobusta();

const configError = ref<string>("");
const configEditorMounted = ref(false);

function onDetailsToggle(event: Event) {
  // Mount on first use, then preserve JSON drafts while the disclosure is closed.
  if (event.target instanceof HTMLDetailsElement && event.target.open) {
    configEditorMounted.value = true;
  }
}

const formatterConfig = useTextDraft(
  () => JSON.stringify(options.value.formatter, null, 2),
  (value: string) => {
    try {
      configError.value = "";
      options.value.formatter = { ...JSON.parse(value) };
    } catch (error) {
      configError.value = error instanceof Error ? error.message : "Invalid JSON";
    }
  },
);
</script>

<template>
  <div class="formatter-panel flex min-h-0 flex-col overflow-hidden">
    <!-- An invalid option is an error too, so the options stay in reach. -->
    <CopyContainer v-if="error" :value="error" class="min-h-0 min-w-0 w-full flex flex-1">
      <pre class="h-full overflow-auto p-2 text-sm text-red-400" v-text="error" />
    </CopyContainer>
    <div v-else class="min-h-0 flex-1 overflow-auto">
      <OutputPreview :code="robusta.formattedText" lang="java" />
    </div>

    <details class="formatter-options shrink-0 border-t" @toggle="onDetailsToggle">
      <summary
        class="flex min-h-9 cursor-pointer select-none items-center gap-2 px-3 text-xs font-medium hover:bg-muted/40"
      >
        <Icon icon="ri:settings-3-line" class="h-3.5 w-3.5 text-muted-foreground" />
        <span>Formatter options</span>
        <span v-if="configError" class="ml-auto text-destructive">Invalid JSON</span>
        <span v-else class="ml-auto font-normal text-muted-foreground">JSON</span>
        <Icon
          icon="ri:arrow-right-s-line"
          class="formatter-options-chevron h-4 w-4 text-muted-foreground"
        />
      </summary>
      <div class="formatter-config-content flex flex-col overflow-hidden border-t bg-background">
        <div class="min-h-0 flex-1">
          <MonacoEditor
            v-if="configEditorMounted"
            v-model="formatterConfig"
            language="json"
            filename="formatter.json"
            :options="{ wordWrap: 'on' }"
          />
        </div>
        <p
          v-if="configError"
          role="alert"
          class="shrink-0 border-t px-3 py-2 text-xs text-destructive"
        >
          {{ configError }}
        </p>
      </div>
    </details>
  </div>
</template>

<style scoped>
.formatter-panel {
  container-type: size;
}

.formatter-options summary {
  list-style: none;
}

.formatter-options summary::-webkit-details-marker {
  display: none;
}

.formatter-config-content {
  height: min(240px, 40cqh);
}

.formatter-options-chevron {
  transition: transform 150ms;
}

.formatter-options[open] .formatter-options-chevron {
  transform: rotate(90deg);
}

@media (prefers-reduced-motion: reduce) {
  .formatter-options-chevron {
    transition: none;
  }
}
</style>
