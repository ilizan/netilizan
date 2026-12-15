<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import art from './art/globe.webp'

const props = defineProps({ paused: Boolean, reduced: Boolean, lights: Boolean })
const emit = defineEmits(['shake'])
const globe = ref()
const flakes = ref()
const sheen = ref()
let frame,
  previous,
  gust = 0,
  wobble
const stars = [
  [37, 20, 1.4],
  [27, 38, 0.45],
  [42, 52, 0.64],
  [25, 55, 0.53],
  [31, 64, 0.61],
  [62, 46, 0.65],
  [69, 45, 0.43],
  [73, 52, 0.44],
  [37, 41, 0.48],
  [22, 63, 0.44],
]
const grains = Array.from({ length: 94 }, () => ({
  x: Math.random() * 500,
  y: Math.random() * 500,
  s: Math.random() ** 2 * 2.1 + 0.72,
  phase: Math.random() * Math.PI * 2,
  speed: Math.random() * 12 + 10,
}))

function snow(time) {
  const ctx = flakes.value.getContext('2d')
  const dt = previous ? Math.min((time - previous) / 1000, 0.06) : 0
  previous = time
  gust *= Math.exp(-dt * 1.95)
  ctx.clearRect(0, 0, 500, 500)
  ctx.fillStyle = '#fff'
  for (const f of grains) {
    f.phase += dt * (1 + gust * 6)
    f.x = (f.x + Math.cos(f.phase) * (7 + gust * 195) * dt + 500) % 500
    f.y = (f.y + (f.speed * f.s - gust * (f.speed * 12 + 70 * Math.sin(f.phase))) * dt + 500) % 500
    ctx.globalAlpha = Math.min(1, f.s * 0.39 + gust)
    ctx.beginPath()
    ctx.arc(f.x, f.y, f.s, 0, Math.PI * 2)
    ctx.fill()
  }
  if (!props.paused && !props.reduced && !document.hidden) frame = requestAnimationFrame(snow)
}
function playback() {
  cancelAnimationFrame(frame)
  previous = 0
  snow(0)
}
function reflect(event) {
  if (props.reduced || event.pointerType !== 'mouse') return
  const bounds = globe.value.getBoundingClientRect()
  const x = (event.clientX - bounds.left) / bounds.width - 0.5
  const y = (event.clientY - bounds.top) / bounds.height - 0.5
  sheen.value.style.transform = 'rotate(' + (x * 20 - y * 11) + 'deg)'
}
function shake() {
  if (props.reduced) return
  gust = 1.85
  wobble?.cancel()
  wobble = globe.value.animate(
    [0, -5, 6, -4, 2, -1, 0].map((a) => ({
      transform: 'rotate(' + a + 'deg) translateY(' + -Math.abs(a) * 0.55 + '%)',
    })),
    { duration: 810, easing: 'ease-in-out' },
  )
}
defineExpose({ shake })
watch(() => [props.paused, props.reduced], playback)
onMounted(() => {
  playback()
  document.addEventListener('visibilitychange', playback)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  wobble?.cancel()
  document.removeEventListener('visibilitychange', playback)
})
</script>

<template>
  <button
    ref="globe"
    class="snow-globe"
    type="button"
    aria-label="轻摇水晶球，抽取一句祝福"
    @click="emit('shake')"
    @pointermove="reflect"
    @pointerleave="sheen.style.transform = ''"
  >
    <span class="glass"></span>
    <img
      :src="art"
      width="1152"
      height="1152"
      alt="雪人和挂满彩灯的圣诞树，身后是亮着灯的小木屋"
      draggable="false"
      fetchpriority="high"
    />
    <span v-if="lights" class="lamps" aria-hidden="true">
      <i
        v-for="([x, y, s], index) in stars"
        :key="x + '-' + y"
        :style="{
          left: x + '%',
          top: y + '%',
          width: s * 10 + '%',
          animationDelay: -index * 0.43 + 's',
        }"
      ></i>
    </span>
    <canvas ref="flakes" width="500" height="500" aria-hidden="true"></canvas>
    <svg viewBox="0 0 500 500" aria-hidden="true" class="glint">
      <defs>
        <linearGradient id="coat" x1=".1" y1="0" x2=".8" y2=".6">
          <stop stop-color="#fff" stop-opacity=".53" />
          <stop offset=".56" stop-color="#baedff" stop-opacity=".04" />
          <stop offset="1" stop-color="#77affe" stop-opacity="0" />
        </linearGradient>
        <linearGradient id="rim" x1="0" x2="0" y1=".2" y2=".88">
          <stop stop-color="white" stop-opacity=".89" />
          <stop offset=".64" stop-color="#e2fbff" stop-opacity=".29" />
          <stop offset="1" stop-color="#ddf6ff" stop-opacity="0" />
        </linearGradient>
      </defs>
      <circle cx="250" cy="250" r="248" fill="none" stroke="url(#rim)" stroke-width="3" />
      <g ref="sheen" class="reflection">
        <ellipse
          cx="228"
          cy="185"
          rx="214"
          ry="140"
          fill="url(#coat)"
          transform="rotate(-31 228 185)"
        />
        <path fill="url(#coat)" d="M36 289Q-1 85 228 18Q36 58 36 289" />
        <g fill="none" stroke="white" stroke-linecap="round">
          <path d="M50 149A227 227 0 0 1 118 65" stroke-width="12" opacity=".55" />
          <path d="M139 51Q157 41 175 35" opacity=".66" stroke-width="6" />
          <path d="M309 18A237 237 0 0 1 465 150" opacity=".68" stroke-width="3" />
          <path d="M466 181Q492 251 454 332" opacity=".48" stroke-width="7" />
          <path d="M21 288Q36 355 85 396" opacity=".34" stroke-width="4" />
        </g>
      </g>
    </svg>
    <i class="flare one"></i><i class="flare two"></i>
  </button>
</template>

<style scoped>
.snow-globe {
  position: relative;
  display: block;
  isolation: isolate;
  aspect-ratio: 1;
  width: 100%;
  cursor: pointer;
  transform-origin: 50% 94%;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  transition: filter 0.3s;
  outline-offset: 4px;
  border-radius: 50%;
}
.snow-globe:hover {
  filter: brightness(1.07);
}
.snow-globe::before {
  content: '';
  position: absolute;
  inset: 86% 8% -3%;
  border-radius: 50%;
  background: radial-gradient(closest-side, #061224f0 20%, #102950bb 68%, transparent);
}
.snow-globe img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  user-select: none;
  filter: saturate(1.16);
}
.glass,
canvas,
.glint {
  position: absolute;
  width: 87.5%;
  height: 87.5%;
  top: 1.7%;
  left: 6.25%;
  border-radius: 50%;
  pointer-events: none;
}
.glass {
  background:
    radial-gradient(ellipse at 66% 46%, #ffcc826e, transparent 30%),
    radial-gradient(
      circle at 48% 62%,
      #99cef0 0%,
      #5494c2e3 39%,
      #296999cc 62%,
      #88dcff91 78%,
      #eaf9ff94
    );
  box-shadow:
    inset 0 0 20px #d9faff,
    inset -4px -30px 35px #97c9ffb5,
    0 0 2px white,
    0 0 84px #7ac7ff6b;
}
.glint,
canvas {
  clip-path: inset(0 0 13% 0);
}
.reflection {
  transform-origin: center;
  transition: transform 0.38s ease-out;
}
.lamps i {
  position: absolute;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  background: radial-gradient(closest-side, #fff6c7b8, #ffba3277 38%, transparent);
  mix-blend-mode: screen;
  animation: twinkle 2.6s infinite alternate;
}
.flare {
  width: 6%;
  position: absolute;
  aspect-ratio: 1;
  filter: drop-shadow(0 0 5px white);
  animation: twinkle 2s infinite alternate;
}
.flare::before {
  content: '';
  position: absolute;
  inset: 0;
  background: #fff;
  clip-path: polygon(50% 0, 55% 44%, 88% 50%, 55% 55%, 50% 100%, 45% 55%, 12% 50%, 45% 44%);
}
.one {
  top: 13%;
  left: 16%;
}
.two {
  top: 58%;
  right: 6%;
  animation-delay: -1.3s;
}
@keyframes twinkle {
  0%,
  12% {
    opacity: 0.3;
  }
  74%,
  100% {
    opacity: 1;
  }
}
@media (prefers-reduced-motion: reduce) {
  .flare,
  .lamps i {
    animation: none;
  }
}
</style>
