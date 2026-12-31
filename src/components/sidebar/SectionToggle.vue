<script setup lang="ts">
import { useId } from "vue";
import { Checkbox } from "~/ui/checkbox";

defineProps<{
  label: string;
  headingId: string;
}>();

const checked = defineModel<boolean | undefined>({ required: true });
const checkboxId = useId();
</script>

<template>
  <h2 :id="headingId" class="settings-toggle-row">
    <label :for="checkboxId">
      {{ label }}
      <Checkbox :id="checkboxId" v-model:checked="checked" />
    </label>
  </h2>
</template>
