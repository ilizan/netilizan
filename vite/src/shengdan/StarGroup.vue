<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({ paused: Boolean })
const group = ref(null)
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const animations = new Set()
let observer,
  visible = false

// Pick a new wait, peak and fade for every pulse, even for the same star.
function twinkle(star, initial = false) {
  const duration = 750 + Math.random() * 1700
  const rest = Number(star.getAttribute('opacity') ?? 0.3) * 0.45
  const animation = star.animate(
    [
      { opacity: rest, easing: 'ease-in-out' },
      {
        opacity: 0.64 + Math.random() * 0.36,
        offset: 0.22 + Math.random() * 0.32,
        easing: 'ease-in-out',
      },
      { opacity: rest },
    ],
    {
      duration,
      delay: initial ? Math.random() * (duration + 2200) - duration : 250 + Math.random() * 4400,
      fill: 'both',
    },
  )
  animations.add(animation)
  animation.onfinish = () => {
    animations.delete(animation)
    animation.cancel()
    twinkle(star)
  }
}

function stop() {
  for (const animation of animations) {
    animation.onfinish = null
    animation.cancel()
  }
  animations.clear()
}

function playback() {
  if (!group.value || motion.matches || !visible || props.paused || document.hidden) return stop()
  if (!animations.size) {
    for (const star of group.value.children) twinkle(star, true)
  }
}

watch(() => props.paused, playback)
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    playback()
  })
  observer.observe(group.value)
  motion.addEventListener('change', playback)
  document.addEventListener('visibilitychange', playback)
})
onBeforeUnmount(() => {
  observer.disconnect()
  motion.removeEventListener('change', playback)
  document.removeEventListener('visibilitychange', playback)
  stop()
})
</script>

<template>
  <g ref="group" aria-hidden="true"><slot /></g>
</template>
