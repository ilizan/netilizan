<script setup>
import { useId } from 'vue'
import StarGroup from './StarGroup.vue'
import points from './art/valley-stars.json'

defineProps({ paused: Boolean, cover: Boolean })
const id = useId()
</script>

<template>
  <!-- Positions are the centers of the bright stars in the original 2600 × 1520 valley.webp. -->
  <svg
    class="valley-stars"
    :class="{ cover }"
    viewBox="0 0 2600 1520"
    :preserveAspectRatio="cover ? 'xMidYMin slice' : 'none'"
    aria-hidden="true"
  >
    <defs>
      <radialGradient :id="id + '-shade'">
        <stop stop-color="#163158" stop-opacity=".86" />
        <stop offset=".32" stop-color="#163158" stop-opacity=".62" />
        <stop offset="1" stop-color="#163158" stop-opacity="0" />
      </radialGradient>
      <radialGradient :id="id + '-halo'">
        <stop stop-color="#fffbd9" />
        <stop offset=".22" stop-color="#ffce68" stop-opacity=".48" />
        <stop offset="1" stop-color="#ffc057" stop-opacity="0" />
      </radialGradient>
      <radialGradient :id="id + '-ice'">
        <stop stop-color="#c3ecff" stop-opacity=".7" />
        <stop offset="1" stop-color="#8ecfff" stop-opacity="0" />
      </radialGradient>
      <g :id="id + '-gold'" class="glint">
        <circle r="22" :fill="`url(#${id}-halo)`" />
        <path d="M0-20C1-3 1-2 15 0C1 2 1 3 0 20C-1 3-1 2-15 0C-1-2-1-3 0-20" fill="#fffbe3" />
        <circle r="2.8" fill="white" />
      </g>
      <g :id="id + '-silver'" class="glint">
        <circle r="10" :fill="`url(#${id}-ice)`" />
        <circle r="2.7" fill="#f5fcff" />
      </g>
    </defs>

    <g :fill="`url(#${id}-shade)`">
      <circle v-for="([x, y], i) in points.gold" :key="'g' + i" :cx="x" :cy="y" r="10" />
      <circle v-for="([x, y], i) in points.silver" :key="'s' + i" :cx="x" :cy="y" r="6" />
    </g>
    <StarGroup :paused="paused">
      <use
        v-for="([x, y], i) in points.gold"
        :key="'g' + i"
        :href="'#' + id + '-gold'"
        :x="x"
        :y="y"
      />
      <use
        v-for="([x, y], i) in points.silver"
        :key="'s' + i"
        :href="'#' + id + '-silver'"
        :x="x"
        :y="y"
      />
    </StarGroup>
  </svg>
</template>

<style scoped>
.valley-stars {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.valley-stars use {
  opacity: 0.3;
}
@media (max-width: 760px) {
  /* Match the cropped background-position of the mobile adventure page. */
  .valley-stars:not(.cover) {
    width: auto;
    aspect-ratio: 2600 / 1520;
    left: 39%;
    transform: translateX(-39%);
  }
  .glint {
    transform: scale(0.68);
  }
}
@media (prefers-reduced-motion: reduce) {
  .valley-stars {
    display: none;
  }
}
</style>
