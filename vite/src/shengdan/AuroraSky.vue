<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  paused: Boolean,
  reduced: Boolean,
  energy: { type: Number, default: 0 },
})
const sky = ref(null)
let ctx, mint, violet, pixels, columns, sizeObserver, visibilityObserver, frame, last
let visible = true
let time = 0
let strength = props.energy
const { sin, cos } = Math

// Sample each vertical glow once, premultiplied for additive lighting.
function ray(colours) {
  const strip = document.createElement('canvas')
  strip.width = 1
  strip.height = 256
  const c = strip.getContext('2d')
  const colour = c.createLinearGradient(0, 0, 0, strip.height)
  const stops = [0, 0.3, 0.55, 0.74, 0.815, 0.84, 0.865, 0.91, 1]
  stops.forEach((offset, i) => colour.addColorStop(offset, colours[i]))
  c.fillStyle = colour
  c.fillRect(0, 0, strip.width, strip.height)
  const lut = c.getImageData(0, 0, 1, strip.height).data
  for (let i = 0; i < lut.length; i += 4) {
    const alpha = lut[i + 3] / 255
    lut[i] *= alpha
    lut[i + 1] *= alpha
    lut[i + 2] *= alpha
  }
  return lut
}

function curtain(texture, phase, base, tilt, opacity) {
  const { width, height, data } = pixels
  const t = time + phase
  columns.fill(0)
  // Project a folded ribbon onto the bottom of the canvas. At each column
  // accumulate the brightness, base altitude and length of nearby rays.
  for (let i = -0.15 * width; i < width * 1.15; i++) {
    const u = i / width
    const wave = u * 12 + phase + 0.52 * sin(u * 8 - t * 0.34) + t * 0.08
    const x = u + 0.04 * sin(wave) + 0.009 * sin(wave * 2.7 + t * 0.2)
    const y = base + 0.15 * cos(wave) + 0.085 * sin(6 * u + t * 0.26) + 0.035 * sin(3 * wave)
    const threads = 0.55 + 0.24 * sin(138 * u - t) + 0.21 * sin(441 * u + t * 1.3)
    const swell = 0.63 + 0.25 * sin(wave * 1.43 - t * 0.45) + 0.12 * cos(51 * u + t * 0.47)
    const length = height * (0.43 + 0.33 * swell + 0.23 * threads + 0.16 * strength)
    const center = (x + tilt * (1 - y)) * width
    const radius = 2.7 - 1.1 * threads
    const light = swell * (0.24 + threads * threads)
    for (
      let j = Math.max(0, Math.ceil(center - radius));
      j < center + radius && j * 3 < columns.length;
      j++
    ) {
      const weight = light * (1 - Math.abs(j - center) / radius)
      columns[3 * j] += weight
      columns[3 * j + 1] += weight * y * height
      columns[3 * j + 2] += weight * length
    }
  }

  const slope = (tilt * width) / height
  for (let i = 0; i < columns.length; i += 3) {
    const density = columns[i]
    if (!density) continue
    const length = columns[i + 2] / density
    const top = columns[i + 1] / density - length * 0.84
    const intensity = 1 - Math.exp(-density * opacity)
    const start = Math.max(0, Math.ceil(top))
    const end = Math.min(height, top + length)
    for (let y = start; y < end; y++) {
      const x = Math.floor(i / 3 - slope * (height - y))
      if (x < 0 || x >= width) continue
      const pos = 4 * (y * width + x)
      const sample = 4 * Math.floor(((y - top) * 256) / length)
      data[pos] += texture[sample] * intensity
      data[pos + 1] += texture[sample + 1] * intensity
      data[pos + 2] += texture[sample + 2] * intensity
    }
  }
}

function draw() {
  pixels.data.fill(0)
  curtain(violet, 2.7, 0.43, 0.06, 0.32 + 0.28 * strength)
  curtain(mint, 0.2, 0.56, 0.085, 0.42 + 0.4 * strength)
  curtain(mint, 5.4, 0.65, 0.11, 0.22 + 0.32 * strength)
  // Convert the accumulated light to RGBA, so dark areas reveal the valley.
  const { data } = pixels
  for (let i = 0; i < data.length; i += 4) {
    const peak = Math.max(data[i], data[i + 1], data[i + 2])
    if (!peak) continue
    const scale = 255 / peak
    data[i] *= scale
    data[i + 1] *= scale
    data[i + 2] *= scale
    data[i + 3] = peak
  }
  ctx.putImageData(pixels, 0, 0)
}

function update(now) {
  frame = requestAnimationFrame(update)
  if (now - last < 50) return
  const dt = Math.min((now - last) / 1000, 0.1)
  last = now
  time += dt
  strength += (props.energy - strength) * (1 - Math.exp(-4 * dt))
  draw()
}

function playback() {
  cancelAnimationFrame(frame)
  if (!ctx || !pixels || !visible || document.hidden || props.paused) return
  if (props.reduced) {
    strength = props.energy
    draw()
  } else {
    last = performance.now()
    frame = requestAnimationFrame(update)
  }
}

function resize() {
  const canvas = sky.value
  if (!canvas) return
  const width = Math.min(canvas.clientWidth, 640)
  const height = Math.min(canvas.clientHeight, 184)
  if (!width || !height || (pixels?.width === width && pixels?.height === height)) return
  canvas.width = width
  canvas.height = height
  pixels = ctx.createImageData(width, height)
  columns = new Float32Array(3 * Math.ceil(width * 1.12))
  if (!props.reduced) draw()
  playback()
}

watch([() => props.paused, () => props.reduced], playback)
watch(
  () => props.energy,
  () => {
    if (props.reduced) playback()
  },
)
onMounted(() => {
  ctx = sky.value.getContext('2d')
  if (!ctx) return
  mint = ray([
    '#917aff00',
    '#8a6cfe2b',
    '#48b9ff61',
    '#00f8ca9c',
    '#0dfbadde',
    '#81ffdcff',
    '#2fffc089',
    '#24edcb27',
    '#13cbe000',
  ])
  violet = ray([
    '#fc86ff00',
    '#e188ff36',
    '#9b6fff81',
    '#7263ffc0',
    '#70afffde',
    '#99e3ffff',
    '#4fb2fba6',
    '#6584f42f',
    '#6491f700',
  ])
  sizeObserver = new ResizeObserver(resize)
  sizeObserver.observe(sky.value)
  visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    playback()
  })
  visibilityObserver.observe(sky.value)
  document.addEventListener('visibilitychange', playback)
  resize()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  sizeObserver?.disconnect()
  visibilityObserver?.disconnect()
  document.removeEventListener('visibilitychange', playback)
  ctx = mint = violet = pixels = columns = null
})
</script>

<template>
  <canvas ref="sky" class="aurora-sky" aria-hidden="true"></canvas>
</template>

<style scoped>
.aurora-sky {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 46%;
  pointer-events: none;
  filter: blur(0.8px);
  mix-blend-mode: screen;
  mask-image: linear-gradient(90deg, #000a, #0007 18%, #000 43%, #000 90%, #000e);
}
</style>
