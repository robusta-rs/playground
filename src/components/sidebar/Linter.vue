<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { computed, ref } from "vue";
import { useRobusta } from "~/composables/robusta";
import { enabledLintRules } from "~/composables/state";
import { Button } from "~/ui/button";
import OptionsDisclosure from "./OptionsDisclosure.vue";
import { Input } from "~/ui/input";
import SectionToggle from "./SectionToggle.vue";
import rules from "~/generated/linter-rules.json";

const { options } = await useRobusta();
const searchQuery = ref("");
const enabledRules = enabledLintRules;

const allRules = rules.map((rule) => rule.value);

const filteredRules = computed(() => {
  const query = searchQuery.value.toLowerCase().trim();
  if (!query) return [];
  return allRules
    .filter((rule) => !enabledRules.value.includes(rule) && rule.includes(query))
    .slice(0, 20);
});

function addRule(rule: string) {
  if (!enabledRules.value.includes(rule)) enabledRules.value.push(rule);
  searchQuery.value = "";
}

function removeRule(rule: string) {
  const index = enabledRules.value.indexOf(rule);
  if (index >= 0) enabledRules.value.splice(index, 1);
}
</script>

<template>
  <section class="settings-section" aria-labelledby="linter-heading">
    <SectionToggle v-model="options.run.lint" heading-id="linter-heading" label="Linter" />
    <OptionsDisclosure :label="enabledRules.length ? `Rules (${enabledRules.length})` : 'Rules'">
      <div class="flex min-w-0 flex-col gap-3">
        <Input
          v-model="searchQuery"
          type="search"
          placeholder="Search rules…"
          aria-label="Search lint rules"
        />
        <div
          v-if="searchQuery.trim()"
          class="max-h-64 overflow-y-auto rounded-md border border-border"
          aria-label="Matching lint rules"
        >
          <button
            v-for="rule in filteredRules"
            :key="rule"
            type="button"
            class="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-accent focus-visible:bg-accent"
            :aria-label="`Add ${rule}`"
            @click="addRule(rule)"
          >
            <span class="min-w-0 break-all font-mono text-xs">{{ rule }}</span>
            <Icon icon="ri:add-line" class="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>
          <p v-if="!filteredRules.length" class="px-3 py-4 text-sm text-muted-foreground">
            No matching rules found.
          </p>
        </div>
        <div class="flex flex-col gap-2">
          <h3 class="text-xs font-medium text-muted-foreground">
            Selected rules <span class="ml-1 font-mono">{{ enabledRules.length }}</span>
          </h3>
          <div
            v-for="rule in enabledRules"
            :key="rule"
            class="flex items-center justify-between gap-2 rounded-md bg-muted px-3 py-2"
          >
            <span class="min-w-0 break-all font-mono text-xs">{{ rule }}</span>
            <Button
              variant="ghost"
              size="icon"
              class="h-6 w-6 shrink-0"
              :aria-label="`Remove ${rule}`"
              @click="removeRule(rule)"
            >
              <Icon icon="ri:close-line" />
            </Button>
          </div>
          <p v-if="!enabledRules.length" class="py-3 text-sm text-muted-foreground">
            No rules selected.
          </p>
        </div>
      </div>
    </OptionsDisclosure>
  </section>
</template>
