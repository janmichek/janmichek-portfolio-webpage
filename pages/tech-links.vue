<script setup lang="ts">
import { techLinks } from '~/data/techLinks'

definePageMeta({ layout: 'slug' })
</script>

<template>
  <article>
    <slug-title
      title="Tech links"
      description="These are the main sources of my outer world contact. I do open them mostly on Sundays.
      There are more links I read about music production and psychology. But lets stick with these 10 top links."/>
    <div class="tech-links">
      <div
        v-for="link in techLinks"
        :key="link.url"
        class="tech-links__item">
        <h4>
          <app-link :to="link.url">
            {{ link.label }}
          </app-link>
        </h4>
        <div>{{ link.description }}</div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.tech-links {
  display: grid;
  gap: var(--space-md);
}
</style>
