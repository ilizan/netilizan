<script setup>
defineProps({ name: { type: String, required: true } })
const paths = {
  play: 'M6 4v16l13-8Z',
  pause: 'M8 5v14M16 5v14',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink: 'M9 4v5H4m11-5v5h5m0 6h-5v5M4 15h5v5',
  copy: 'M8 8h12v13H8zM4 16V3h11',
  check: 'm4 12 5 5L20 6',
  menu: 'M3 5h18M3 12h18M3 19h18',
  arrow: 'M5 19 19 5M6 5h13v13',
}
</script>

<template>
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[name]" />
  </svg>
</template>
