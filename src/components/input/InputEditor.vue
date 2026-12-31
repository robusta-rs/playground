<script setup lang="ts">
import * as monaco from "monaco-editor/editor/editor.api";
import { computed, ref, useTemplateRef, watchEffect } from "vue";
import { useRobusta } from "~/composables/robusta";
import { editorValue } from "~/composables/state";
import { createDiagnosticPositionMapper } from "~/utils/diagnostic-offsets";
import MonacoEditor from "../MonacoEditor.vue";

defineProps<{
  filename: string;
}>();

const { robusta } = await useRobusta();

const monacoRef = useTemplateRef("monacoRef");
const toPosition = computed(() => createDiagnosticPositionMapper(editorValue.value));
// Resolve the lazy map only when a diagnostic label actually needs a position.
const getPositionAt = (byteOffset: number) => toPosition.value(byteOffset);
const markers = ref<monaco.editor.IMarkerData[]>([]);

watchEffect(() => {
  const diagnostics = robusta.value.getDiagnostics();
  markers.value = diagnostics.map((d) => {
    const startPos = getPositionAt(d.labels[0]?.start ?? 0);
    const endPos = getPositionAt(d.labels[0]?.end ?? 0);
    return {
      severity:
        d.severity === "Warning" ? monaco.MarkerSeverity.Warning : monaco.MarkerSeverity.Error,
      startLineNumber: startPos.lineNumber,
      startColumn: startPos.column,
      endLineNumber: endPos.lineNumber,
      endColumn: endPos.column,
      message: `Robusta ${d.severity}: ${d.message}`,
    };
  });
});

defineExpose({
  getPositionAt,
  revealRange: (start: number, end: number) =>
    monacoRef.value?.revealRange(getPositionAt(start), getPositionAt(end)),
});
</script>

<template>
  <MonacoEditor
    ref="monacoRef"
    v-model="editorValue"
    language="java"
    :filename="`/${filename}`"
    :markers
  />
</template>
