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

const snowCount = 45
const snow = Array.from({ length: snowCount }, (_, i) => ({
  left: (i + Math.random()) / snowCount * 100 + '%',
  width: (i % 3 ? 3 + Math.random() * 3 : 12 + Math.random() * 7) + 'px',
  '--drift': Math.random() * 80 - 40 + 'px',
  animationDelay: -Math.random() * 16 + 's',
  animationDuration: 7 + Math.random() * 9 + 's',
}))

// Stagger starting heights so adjacent squares don't rise in a row.
const squares = [16, 21, 26, 17, 22, 27, 18, 23, 28].map((duration, i) => ({
  left: 6 + i * 11 + '%',
  width: 14 + (i * 7) % 30 + 'px',
  animationDelay: -duration * ((i * .39 + .16) % 1) + 's',
  animationDuration: duration + 's',
}))
</script>

<template>
  <div class="scene" :class="{ paused }" aria-hidden="true">
    <div class="night">
      <canvas ref="sky" />
      <i v-for="(star, i) in stars" :key="i" class="star" :style="star" />
      <i class="meteor first" />
      <i class="meteor second" />
      <i class="meteor third" />
    </div>
    <i v-for="(style, i) in squares" :key="'square' + i" class="square" :style="style" />
    <i v-for="(style, i) in snow" :key="'snow' + i" class="snow" :class="{ flake: i % 3 === 0 }" :style="style" />
    <div class="river">
      <i class="wave far" />
      <i class="wave middle" />
      <i class="wave near" />
      <i class="glint" />
    </div>
  </div>
</template>

<style scoped>
.scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  container-type: size;
  pointer-events: none;
}
.night {
  position: absolute;
  inset: 0 0 32%;
  overflow: hidden;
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
.square {
  bottom: -56px;
  aspect-ratio: 1;
  translate: -50% 0;
  border: 2px solid #b4deff47;
  border-radius: 35%;
  animation: rise linear infinite;
}
.snow {
  top: -24px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #bbdfffcc;
  box-shadow: 0 0 5px #a9dcff99;
  animation: snow linear infinite;
}
.flake {
  background: url('./flake.svg') center / contain no-repeat;
  box-shadow: none;
  filter: drop-shadow(0 0 3px #9ad9ff99);
}
@media (max-width: 560px) {
  .snow:nth-child(even) { display: none; }
  .square { scale: .76; }
}
.river {
  --wavelength: clamp(380px, 75vw, 700px);
  position: absolute;
  inset: 67% 0 0;
  background: linear-gradient(transparent, #478de751);
}
/* One extra wavelength keeps each moving layer seamless. */
.wave {
  inset: auto 0 0 calc(-1 * var(--wavelength));
  height: 52%;
  animation: flow 16s linear infinite;
}
.far, .middle {
  mask: url('./wave.svg') repeat-x 0 bottom / var(--wavelength) 100%;
}
.far {
  height: 83%;
  background: #83c6fc4d;
  animation-duration: 8s;
}
.middle {
  background: #599ee485;
  animation-direction: reverse;
}
.near {
  background: url('./wave.svg') repeat-x 0 bottom / var(--wavelength) 100%;
  opacity: .78;
}
.glint {
  inset: 0 100% 0 auto;
  width: min(52%, 580px);
  background: linear-gradient(105deg, transparent 15%, #d5f4ff59, transparent 85%);
  mask-image: linear-gradient(transparent, black);
  animation: glint 16s linear infinite;
}
.paused i { animation-play-state: paused; }
@keyframes snow {
  to { transform: translate(var(--drift), calc(100cqh + 48px)) rotate(1turn); }
}
@keyframes rise {
  to { transform: translateY(calc(-100cqh - 112px)) rotate(260deg); }
}
@keyframes flow { to { transform: translateX(var(--wavelength)); } }
@keyframes glint { to { transform: translateX(calc(100cqw + 100%)); } }
@keyframes glow { from { opacity: .15; } to { opacity: 1; } }
@keyframes fall {
  0% { transform: translateX(100%); opacity: 0; }
  10% { opacity: 1; }
  25%, 100% { transform: translateX(-115%); opacity: 0; }
}
</style>
