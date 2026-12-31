<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { useMediaQuery } from "@vueuse/core";
import { computed, useTemplateRef } from "vue";
import { useRobusta } from "~/composables/robusta";
import { Splitter, SplitterPanel, SplitterResizeHandle } from "~/ui/splitter";
import InputEditor from "./input/InputEditor.vue";
import DiagnosticPanel from "./output/DiagnosticPanel.vue";
import FormatterPanel from "./output/FormatterPanel.vue";

const FILENAME = "Test.java";

const { robusta } = await useRobusta();

const isMdAndUp = useMediaQuery("(min-width: 768px)");
const splitterDirection = computed(() => (isMdAndUp.value ? "horizontal" : "vertical"));
const inputRef = useTemplateRef("inputRef");
</script>

<template>
  <main class="workspace min-h-0 min-w-0 flex flex-1" aria-label="Code workspace">
    <Splitter :direction="splitterDirection" class="min-w-0 flex-1">
      <SplitterPanel :default-size="50" :min-size="20" class="flex flex-col">
        <div class="panel-heading flex shrink-0 items-center justify-between gap-3 px-4">
          <div class="flex min-w-0 items-center gap-2 text-xs font-medium">
            <Icon icon="ri:code-s-slash-line" class="h-4 w-4 shrink-0 text-primary" />
            <span class="truncate">{{ FILENAME }}</span>
          </div>
          <span class="text-xs text-muted-foreground">Source</span>
        </div>
        <div class="h-full min-h-0 min-w-0 flex flex-1 flex-col">
          <div class="min-h-0 flex-1">
            <InputEditor ref="inputRef" :filename="FILENAME" />
          </div>

          <DiagnosticPanel
            v-if="robusta.getDiagnostics().length"
            :filename="FILENAME"
            :get-position-at="inputRef?.getPositionAt"
            @navigate="(start, end) => inputRef?.revealRange(start, end)"
          />
        </div>
      </SplitterPanel>

      <SplitterResizeHandle />

      <SplitterPanel :default-size="50" :min-size="20" class="flex flex-col overflow-hidden">
        <div class="panel-heading flex shrink-0 items-center gap-2 px-4 text-xs font-medium">
          <Icon icon="ri:align-left" class="h-4 w-4 shrink-0 text-primary" />
          <span>Formatted</span>
        </div>
        <FormatterPanel class="min-h-0 flex-1" />
      </SplitterPanel>
    </Splitter>
  </main>
</template>
