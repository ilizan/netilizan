<script setup>
defineProps({ name: { type: String, required: true } })
const strokes = {
  music: 'M9 18V5l12-2v13M9 8l12-2M9 18c0 4-7 5-7 1 0-3 7-5 7-1M21 16c0 4-7 5-7 1 0-3 7-5 7-1',
  mute: 'M9 18V5l12-2v9M9 8l12-2M9 18c0 4-7 5-7 1 0-3 7-5 7-1M15 16l5 5m0-5-5 5',
  snow: 'M12 2v20m-3-18 3 3 3-3M9 20l3-3 3 3M3 7l18 10M3 17 21 7M3 10l4-1-1-4m12 0-1 4 4 1M3 14l4 1-1 4m12 0-1-4 4-1',
  expand: 'M3 9V4h5M16 4h5v5M3 15v5h5m8 0h5v-5',
  shrink: 'M3 9h5V4M16 4v5h5M3 15h5v5m8 0v-5h5',
  close: 'M5 5l14 14M19 5 5 19',
  next: 'M9 5l7 7-7 7',
  play: 'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 1 1 19 0ZM10 8l6 4-6 4Z',
  stop: 'M6 6h12v12H6z',
  prev: 'M15 5l-7 7 7 7',
  sparkle: 'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m3-3h-6M20 17v4m-2-2h4',
  sleigh:
    'M2 20h16q4 0 4-4M5 17l-2-9 6 2 3 4 6-1q1-2 3-2M5 17h12l2-5M8 17v3m7-3v3M15 2v7m-3.5-3.5h7M5 3v3M3.5 4.5h3',
  star: 'm12 2 3 6.5 7 .9-5 5 1.1 7L12 18l-6.1 3.4 1.1-7-5-5 7-.9z',
  gift: 'M3 8h18v4H3z M5 12v9h14v-9M12 8v13 M12 8C3 9 4 2 7 3Q10 3 12 8C21 9 20 2 17 3Q14 3 12 8',
}
</script>

<template>
  <svg
    aria-hidden="true"
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path :d="strokes[name]" />
  </svg>
</template>
