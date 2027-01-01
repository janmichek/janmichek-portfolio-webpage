<script setup lang="ts">
import { sections as gitFlowSections } from '~/data/gitFlow'

definePageMeta({ layout: 'slug' })
</script>

<template>
  <article>
    <slug-title
      title="Git Flow"
      description="
    No worry if our company does not have solid workflow yet. After working for different companies, I can see what's
     ultimately working now.
    I wrote down these rules to make collaboration aligned, so we can iterate from here.
    In the case of missing dev lead or to instruct junior developers, we may use these basics."/>

    <template v-for="section in gitFlowSections" :key="section.id">
      <title-section class="git-flow__title">
        {{ section.title }}
      </title-section>
      <app-checklist
        :list="section.items"
        :name="section.id"/>
    </template>
  </article>
</template>

<style scoped>
.git-flow__title {
  margin-top: var(--space-xl);
  font-family: var(--font-serif);
  font-size: var(--text-3xl);
}
</style>
