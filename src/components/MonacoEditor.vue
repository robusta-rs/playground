<script lang="ts" setup>
import * as monaco from "monaco-editor/editor/editor.api";
import { onBeforeUnmount, onMounted, ref, shallowRef, watch, watchEffect } from "vue";
import { dark } from "~/composables/state";
import { getEditorTheme, registerEditorThemes } from "~/utils/editor-theme";

defineOptions({ name: "MonacoEditor" });

const props = defineProps<{
  modelValue: string;
  language: string;
  options?: monaco.editor.IStandaloneEditorConstructionOptions;
  filename: string;
  markers?: monaco.editor.IMarkerData[];
}>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const container = ref<HTMLElement>();
const instance = shallowRef<monaco.editor.IStandaloneCodeEditor>();
const model = initModel();
let pendingSelection: [monaco.IPosition, monaco.IPosition] | undefined;

model.onDidChangeContent(() => emit("update:modelValue", model.getValue()));

function initModel() {
  const model = monaco.editor.createModel(
    props.modelValue,
    props.language,
    monaco.Uri.file(props.filename),
  );
  model.updateOptions({
    bracketColorizationOptions: { enabled: false, independentColorPoolPerBracketType: false },
  });
  return model;
}

watch(dark, (isDark) => monaco.editor.setTheme(getEditorTheme(isDark)));

watch(
  () => props.modelValue,
  (value) => {
    if (model.getValue() !== value) model.setValue(value);
  },
);

watchEffect(() => {
  monaco.editor.setModelMarkers(model, "robusta", props.markers ?? []);
});

function initMonaco() {
  const editorOptions: monaco.editor.IStandaloneEditorConstructionOptions = {
    minimap: { enabled: false },
    fontSize: 13,
    lineHeight: 23,
    padding: { top: 16, bottom: 16 },
    lineNumbersMinChars: 3,
    scrollBeyondLastLine: false,
    smoothScrolling: true,
    fixedOverflowWidgets: true,
    fontFamily: `ui-monospace, Menlo, Monaco, "Cascadia Code", "Cascadia Mono", "Segoe UI Mono", "Roboto Mono", "Oxygen Mono", "Ubuntu Monospace", "Source Code Pro","Fira Mono", "Droid Sans Mono", "Courier New", monospace`,
    ...props.options,
    model,
    theme: getEditorTheme(dark.value),
    automaticLayout: true,
  };

  instance.value = monaco.editor.create(container.value!, editorOptions);
}

onMounted(async () => {
  try {
    await registerEditorThemes();
  } catch (error) {
    console.warn("Failed to load editor highlighting; using the built-in theme:", error);
  }
  if (!model.isDisposed()) {
    initMonaco();
    if (pendingSelection) {
      revealRange(...pendingSelection);
      pendingSelection = undefined;
    }
  }
});

onBeforeUnmount(() => {
  instance.value?.dispose();
  instance.value = undefined;
  model.dispose();
});

function revealRange(start: monaco.IPosition, end: monaco.IPosition) {
  const editor = instance.value;
  if (!editor) {
    pendingSelection = [start, end];
    return;
  }
  const range = monaco.Range.fromPositions(start, end);
  editor.setSelection(range);
  editor.revealRangeInCenterIfOutsideViewport(range);
  editor.focus();
}

defineExpose({
  revealRange,
});
</script>

<template>
  <div ref="container" class="h-full w-full" />
</template>
