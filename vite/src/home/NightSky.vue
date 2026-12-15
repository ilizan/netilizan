<script setup>
import { onMounted, onUnmounted, ref } from 'vue'

defineProps({ paused: Boolean })
const sky = ref(null)
let observer

// Paint the dense, static background once. Only the brighter stars animate.
function paint() {
  const canvas = sky.value
  const { clientWidth: w, clientHeight: h } = canvas
  const scale = Math.min(devicePixelRatio, 2)
  canvas.width = w * scale
  canvas.height = h * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  for (let i = 0; i < w * h / 560; i++) {
    const x = Math.random() * w
    const y = Math.random() * h
    const r = .3 + Math.random() ** 4
    ctx.globalAlpha = (.25 + Math.random() * .7) * (1 - y / h * .82)
    ctx.fillStyle = i % 5 ? '#deecff' : '#ffe0b5'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

onMounted(() => {
  observer = new ResizeObserver(paint)
  observer.observe(sky.value)
})
onUnmounted(() => observer.disconnect())

const stars = Array.from({ length: 52 }, (_, i) => ({
  left: Math.random() * 100 + '%',
  top: Math.random() * 100 + '%',
  width: (i % 5 ? 2 : 5) + 'px',
  animationDelay: -Math.random() * 5 + 's',
  animationDuration: 2 + Math.random() * 3 + 's',
}))
</script>

<template>
  <div class="night" :class="{ paused }" aria-hidden="true">
    <canvas ref="sky" />
    <i v-for="(star, i) in stars" :key="i" class="star" :style="star" />
    <i class="meteor first" />
    <i class="meteor second" />
    <i class="meteor third" />
  </div>
</template>

<style scoped>
.night {
  position: absolute;
  inset: 0 0 32%;
  overflow: hidden;
  pointer-events: none;
  mask-image: linear-gradient(black 72%, transparent);
}
canvas { width: 100%; height: 100%; }
i { position: absolute; }
.star {
  background: white;
  aspect-ratio: 1;
  border-radius: 50%;
  box-shadow: 0 0 7px 1px #badcff;
  animation: glow ease-in-out infinite alternate;
}
.star:nth-child(5n + 2) {
  scale: 2;
  clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
}
.meteor {
  width: clamp(90px, 14vw, 250px);
  height: 1.5px;
  background: linear-gradient(90deg, #fff, #b4daff88 18%, transparent);
  filter: drop-shadow(0 0 4px #a4d4ff);
  animation: fall 7s linear infinite;
  rotate: -29deg;
  transform-origin: left;
}
.meteor::before {
  content: '';
  position: absolute;
  top: -1px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: white;
  box-shadow: 0 0 8px 2px #d3e4ff;
}
.first { top: 24%; left: 77%; animation-delay: -.5s; }
.second { top: 53%; left: 22%; animation-delay: -3.8s; scale: .68; }
.third { top: 12%; left: 38%; animation-delay: -5.6s; scale: .48; }
.paused i { animation-play-state: paused; }
@keyframes glow { from { opacity: .15; } to { opacity: 1; } }
@keyframes fall {
  0% { transform: translateX(100%); opacity: 0; }
  10% { opacity: 1; }
  25%, 100% { transform: translateX(-115%); opacity: 0; }
}
</style>
