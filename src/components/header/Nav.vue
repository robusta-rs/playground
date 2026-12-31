<script setup lang="ts">
import { Icon } from "@iconify/vue";
</script>

<template>
  <nav aria-label="Main">
    <a
      class="flex items-center px-3"
      href="https://robusta.rs/docs/guide/introduction"
      target="_blank"
      rel="noopener"
    >
      <span
        class="text-xs text-muted-foreground font-medium transition-colors hover:text-foreground"
      >
        Guide
      </span>
      <Icon icon="ri:arrow-right-up-line" class="ml-1 h-3 w-3 text-muted-foreground" />
    </a>
  </nav>
</template>
