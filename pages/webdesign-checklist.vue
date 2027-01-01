<script setup lang="ts">
import { checklist } from '~/data/webdesignChecklist'

definePageMeta({ layout: 'slug' })
</script>

<template>
  <article>
    <slug-title
      title="Webdesign checklist"
      description="
    Nothing great is created alone, so I created this to make collaboration better.
    These are frequent requests on design sketches that applies almost ultimately.
    A set of nice recommendations for handovers and future projects."/>
    <app-checklist :list="checklist"/>
  </article>
</template>
