<script setup lang="ts">
import { Icon } from "@iconify/vue";
</script>

<template>
  <a
    class="hidden border-l border-border px-3 md:block"
    href="https://github.com/robusta-rs/robusta"
    aria-label="GitHub"
    target="_blank"
    rel="noopener"
  >
    <Icon
      icon="ri:github-fill"
      class="h-4 w-4 text-muted-foreground transition-colors hover:text-foreground"
    />
  </a>
</template>
