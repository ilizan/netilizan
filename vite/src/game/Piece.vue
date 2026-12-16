<script setup>
import { creams } from './recipe'
defineProps({ name: { type: String, required: true } })
</script>

<template>
  <svg viewBox="0 0 100 100" :style="creams[name]" aria-hidden="true">
    <use :href="creams[name] ? '#drip-cream' : '#piece-' + name"/>
  </svg>
</template>
