<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import ValleyStars from './ValleyStars.vue'
import letter from './art/letter.webp'

const emit = defineEmits(['post'])
const story = [
  ['雪夜来信', '驯鹿邮差捡到一封信。收信人那一栏，写着“每个赶路的人”。'],
  ['松林深处', '谁写的信呢？它循着一串小脚印，跑进松林深处。'],
  ['点灯的人', '守夜人提着灯说，写信的孩子刚刚从这里经过。'],
  ['弯弯的雪路', '拐过弯，风里传来铃声。戴红帽子的女孩正朝它招手。'],
  ['窗前的愿望', '“我想把家里的灯，寄给每个还在赶路的人。”'],
  ['一盏接一盏', '邮差打开信封。小镇的窗子一扇接一扇地亮了。'],
  ['下一封，寄给谁', '驯鹿为你留了一个座位。一起飞去北极邮局吧。'],
]
const chapter = ref(0)
const ride = ref(null)
const canvas = ref(null)
const flakes = ref(null)
let ctx, snowCtx, observer, motion, frame, previous, drag, dialog, lastDistance
let w,
  h,
  horizon,
  focal,
  distance = 0,
  clock = 0,
  wheelTime = -1000
const scene = []
const random = (n) => Math.abs(Math.sin(n * 146.17 + 17) * 7391.47) % 1
const clamp = (n, max) => Math.max(0, Math.min(n, max))

function go(index) {
  if (chapter.value === 6 && index === 0) distance = 0
  chapter.value = clamp(index, story.length - 1)
  redraw()
}
function wheel(event) {
  const now = performance.now()
  if (Math.abs(event.deltaY) < 3 || now - wheelTime < 620) return
  wheelTime = now
  go(chapter.value + Math.sign(event.deltaY))
}
function key(event) {
  const forward = ['ArrowRight', 'ArrowDown', 'PageDown']
  const backward = ['ArrowLeft', 'ArrowUp', 'PageUp']
  if (event.key === ' ' && event.target.tagName === 'BUTTON') return
  if (!forward.includes(event.key) && !backward.includes(event.key) && event.key !== ' ') return
  event.preventDefault()
  if (!event.repeat) go(chapter.value + (backward.includes(event.key) ? -1 : 1))
}
function down(event) {
  if (!event.isPrimary || event.target.closest('button')) return
  ride.value.setPointerCapture(event.pointerId)
  drag = event
}
function up(event) {
  if (!drag || drag.pointerId !== event.pointerId) return
  const x = drag.clientX - event.clientX,
    y = drag.clientY - event.clientY
  const delta = Math.abs(x) > Math.abs(y) ? x : y
  if (Math.abs(delta) > 30) go(chapter.value + Math.sign(delta))
  drag = null
}

function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function path(c, points, fill) {
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fillStyle = fill
  c.fill()
}

// Paint the roadside scenery once. Distance controls size and occlusion.
function sprite(kind, seed) {
  const plane = document.createElement('canvas')
  plane.width = plane.height = 480
  const c = plane.getContext('2d')
  c.translate(240, 476)
  if (kind === 'pine') {
    c.fillStyle = '#273856'
    c.fillRect(-10, -160, 20, 160)
    for (let i = 0; i < 12; i++) {
      const y = -48 - i * 31
      const radius = 142 - i * 10
      for (let j = 0; j < 10; j++) {
        const n = i * 10 + j + seed
        const x = ((radius * (j - 4.5)) / 4.5) * (0.88 + random(n) * 0.22)
        const end = y + random(n + 2) * 23 - 0.17 * Math.abs(x)
        const b = radius * 0.19
        path(
          c,
          [
            0,
            y - 85,
            x - b,
            end - 16,
            x - b * 0.7,
            end,
            x,
            end - 6,
            x + b * 0.6,
            end + 2,
            x + b,
            end - 20,
            0,
            y - 77,
          ],
          '#0a2341',
        )
        path(
          c,
          [0, y - 82, x - b, end - 23, x, end - 8, x + b, end - 20, 0, y - 69],
          j < 5 ? '#2a5271' : '#193e62',
        )
        path(
          c,
          [
            0,
            y - 85,
            x - b,
            end - 24,
            x - b * 0.4,
            end - 16,
            x + b * 0.4,
            end - 19,
            x + b,
            end - 29,
            0,
            y - 80,
          ],
          j < 5 ? '#abcfee' : '#729dc8',
        )
      }
      if (seed === 1 && i % 2 === 1) {
        for (let j = -4; j <= 4; j++) {
          const x = (radius * j) / 5,
            top = y - 9 - j * j * 1.25
          glow(c, x, top, 15, '#ffc562a0')
          c.fillStyle = '#fff5c2'
          c.beginPath()
          c.arc(x, top, 3.6, 0, Math.PI * 2)
          c.fill()
        }
      }
    }
  } else if (kind === 'lamp') {
    c.fillStyle = '#172941'
    c.fillRect(-7, -306, 14, 306)
    c.fillRect(-14, -51, 28, 51)
    c.fillRect(-19, -10, 38, 10)
    c.fillStyle = '#fab661'
    c.fillRect(-9, -282, 18, 6)
    path(c, [-40, -391, 40, -391, 27, -298, -27, -298], '#132039')
    path(c, [-31, -381, 31, -381, 20, -309, -20, -309], '#fff2ad')
    c.fillStyle = '#855028'
    c.fillRect(-2, -384, 4, 75)
    path(c, [-54, -385, 0, -440, 54, -385], '#29435d')
    path(c, [-50, -389, 0, -445, 52, -389, 9, -406], '#bedbf8')
    glow(c, 0, -342, 128, '#ffa839b5')
    glow(c, 0, -342, 68, '#fff5b5d9')
  } else {
    c.fillStyle = '#59333c'
    c.fillRect(87, -404, 35, 157)
    c.fillStyle = '#d6e6fb'
    c.fillRect(81, -411, 48, 14)
    path(c, [-178, 0, -178, -237, 0, -415, 178, -237, 178, 0], seed ? '#733438' : '#533b42')
    c.fillStyle = '#281e3285'
    for (let i = 0; i < 16; i++) c.fillRect(-178, -i * 15, 356, 3)
    path(c, [-212, -210, 0, -445, 212, -210, 180, -193, 0, -375, -180, -193], '#2c2939')
    path(c, [-221, -212, 0, -464, 221, -212, 203, -205, 0, -422, -203, -205], '#c8e0fc')
    path(c, [-221, -215, 0, -464, 218, -218, 0, -446], '#f4f5ff')
    for (let i = -9; i <= 9; i++) {
      const x = i * 21,
        y = -403 + Math.abs(x) * 1.06
      glow(c, x, y, 20, '#ff9c30bc')
      c.fillStyle = '#fff1ad'
      c.fillRect(x - 3, y - 3, 6, 6)
    }
    c.fillStyle = '#163c44'
    c.fillRect(-40, -151, 80, 151)
    c.fillStyle = '#fac876'
    c.fillRect(24, -72, 8, 8)
    for (const x of [-105, 0, 105]) {
      const y = x ? -122 : -260
      glow(c, x, y, 114, '#ff9738ba')
      c.fillStyle = '#ffde85'
      c.fillRect(x - 34, y - 42, 68, 84)
      c.fillStyle = '#844833'
      c.fillRect(x - 3, y - 43, 6, 86)
      c.fillRect(x - 34, y - 4, 68, 7)
      c.fillStyle = '#e5e6ed'
      c.fillRect(x - 40, y + 41, 80, 8)
    }
    glow(c, 0, -50, 130, '#ffb95439')
  }
  return plane
}

function populate() {
  const trees = [0, 1, 2].map((n) => sprite('pine', n))
  const homes = [0, 1].map((n) => sprite('home', n))
  const lamp = sprite('lamp', 0)
  for (let i = 0; i < 58; i++) {
    const z = 2 + i * 1.72
    for (const side of [-1, 1]) {
      const r = random(i * side)
      scene.push({ z: z + r, x: side * (6 + r * 6), size: 5 + r * 6, art: trees[i % 3] })
      if (i > 26 && i % 3 === 0) {
        scene.push({ z: z + r * 2, x: side * 5.2, size: 5.2, art: homes[+(r > 0.5)], warm: true })
      } else if (i < 27 || i % 3 === 1) {
        scene.push({ z: z + r, x: side * (3.45 + r), size: 4.6 + r * 3, art: trees[(i + 1) % 3] })
      }
      if (i % 5 === 3) scene.push({ z, x: side * 2.03, size: 3.15, art: lamp, warm: true })
    }
  }
  scene.push({ z: 81, x: 0, size: 5.5, art: homes[1], warm: true })
  scene.sort((a, b) => b.z - a.z)
}

const bend = (z) => 1.2 * Math.sin(z / 5) + 1.5 * Math.cos(z / 9)

function drawRoad() {
  const offset = bend(distance)
  const center = (z) => w / 2 + ((bend(z + distance) - offset) * focal) / z
  const c = ctx
  const snow = c.createLinearGradient(0, horizon, 0, h)
  snow.addColorStop(0, '#6288b4')
  snow.addColorStop(0.36, '#94b6da')
  snow.addColorStop(1, '#3f6493')
  c.clearRect(0, 0, w, h)
  c.fillStyle = snow
  c.fillRect(0, horizon, w, h)
  glow(c, w / 2, horizon, Math.min(w, h) * 0.53, '#fff1c6a0')
  for (const track of [-1.64, 0, 1.64, -0.48, 0.48]) {
    const points = []
    const half = track === 0 ? 1.65 : Math.abs(track) > 0.8 ? 0.1 : 0.03
    for (let j = 0; j <= 120; j++) {
      const z = (focal * 1.5) / (((j + 1) * h) / 220)
      points.push(center(z) + ((track - half) * focal) / z, horizon + (focal * 1.5) / z)
    }
    for (let j = 120; j >= 0; j--) {
      const z = (focal * 1.5) / (((j + 1) * h) / 220)
      points.push(center(z) + ((track + half) * focal) / z, horizon + (focal * 1.5) / z)
    }
    path(c, points, track === 0 ? '#e4ebff70' : '#43649346')
  }
  for (const item of scene) {
    const z = item.z - distance
    if (z < 0.7 || z > 50) continue
    const scale = focal / z,
      size = scale * item.size
    const x = center(z) + item.x * scale,
      y = horizon + 1.5 * scale
    if (x + size * 0.5 < 0 || x - size * 0.5 > w) continue
    c.globalAlpha = clamp((50 - z) / 33, 1)
    c.fillStyle = '#203e6038'
    c.beginPath()
    c.ellipse(x, y, size * (item.warm ? 0.17 : 0.28), size * 0.022, 0, 0, Math.PI * 2)
    c.fill()
    if (item.warm) glow(c, x, y, size * 0.38, '#ffdb8ca3')
    c.drawImage(item.art, x - size * 0.5, y - size, size, size)
  }
  c.globalAlpha = 1
}
function draw(now) {
  frame = null
  if (!w || !h) return
  const dt = Math.min(0.065, (now - (previous ?? now)) / 1000)
  previous = now
  if (!motion.matches) clock += dt
  const target = chapter.value * 12
  distance += (target - distance) * (motion.matches ? 1 : 1 - Math.exp(-dt * 3.5))
  if (Math.abs(target - distance) < 0.01) distance = target
  if (lastDistance !== distance) {
    drawRoad()
    lastDistance = distance
  }
  const c = snowCtx
  c.clearRect(0, 0, w, h)
  c.fillStyle = '#fff'
  for (let i = 0; i < 280; i++) {
    const z = 1 + ((random(i) * 20 + 100 - distance) % 20)
    const x = w / 2 + ((random(i + 700) * 2 - 1) * w * 9) / z + Math.sin(clock * 0.8 + i) * 14
    const y = (random(i + 900) * h + clock * (16 + 110 / z)) % h
    c.globalAlpha = 0.28 + random(i + 88) * 0.56
    c.beginPath()
    c.arc(x, y, 0.4 + 4 / z, 0, Math.PI * 2)
    c.fill()
  }
  c.globalAlpha = 1
  if (!motion.matches) redraw()
}
function redraw() {
  if (!frame) frame = requestAnimationFrame(draw)
}
function resize() {
  w = ride.value.clientWidth
  h = ride.value.clientHeight
  horizon = h * 0.525
  focal = Math.min(w * 0.88, h * 0.78)
  const ratio = Math.min(devicePixelRatio, 2)
  canvas.value.width = w * ratio
  canvas.value.height = h * ratio
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  lastDistance = undefined
  flakes.value.width = w
  flakes.value.height = h
  redraw()
}
onMounted(() => {
  motion = matchMedia('(prefers-reduced-motion: reduce)')
  motion.addEventListener('change', redraw)
  ctx = canvas.value.getContext('2d')
  snowCtx = flakes.value.getContext('2d')
  populate()
  dialog = ride.value.closest('dialog') || ride.value
  dialog.addEventListener('keydown', key)
  observer = new ResizeObserver(resize)
  observer.observe(ride.value)
  resize()
  ride.value.focus({ preventScroll: true })
})
onBeforeUnmount(() => {
  observer?.disconnect()
  dialog?.removeEventListener('keydown', key)
  motion?.removeEventListener('change', redraw)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <section
    ref="ride"
    class="winter-ride"
    tabindex="-1"
    aria-label="雪夜送信之旅"
    @wheel.prevent.stop="wheel"
    @pointerdown="down"
    @pointerup="up"
    @pointercancel="drag = null"
  >
    <ValleyStars cover />
    <canvas ref="canvas" aria-hidden="true"></canvas>
    <canvas ref="flakes" aria-hidden="true"></canvas>
    <div class="chapter" aria-live="polite">
      <small>✦　雪夜送信　{{ chapter + 1 }} / 7　✦</small>
      <div :key="chapter" class="words">
        <h2>{{ story[chapter][0] }}</h2>
        <p>{{ story[chapter][1] }}</p>
      </div>
    </div>
    <div class="ride-actions">
      <img :src="letter" alt="" draggable="false" />
      <div>
        <button v-if="chapter" class="back" @click="go(chapter === 6 ? 0 : chapter - 1)">
          {{ chapter === 6 ? '重走一次' : '上一幕' }}
        </button>
        <button v-if="chapter < 6" @click="go(chapter + 1)">下一幕　→</button>
        <button v-else @click="emit('post')">去北极邮局　→</button>
      </div>
      <p>滚动鼠标、滑动屏幕或按方向键前行</p>
    </div>
  </section>
</template>

<style scoped>
.winter-ride {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  background: #0c2142 url('./art/valley.webp') center top/cover no-repeat;
  color: white;
  text-align: center;
  touch-action: none;
  user-select: none;
  outline: none;
}
.winter-ride canvas,
.winter-ride::after {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.winter-ride::after {
  content: '';
  background:
    radial-gradient(ellipse 55% 27% at 50% 19%, #02173996, transparent),
    linear-gradient(#03143280, transparent 43%, transparent 69%, #051530d9);
}
.chapter,
.ride-actions {
  position: absolute;
  left: 0;
  width: 100%;
  z-index: 1;
}
.chapter {
  top: 9%;
  text-shadow:
    0 2px 10px #041126,
    0 0 22px #041126;
}
.chapter small {
  color: #ffdf9b;
  letter-spacing: 0.18em;
  font-size: 14px;
}
.chapter h2 {
  font:
    clamp(36px, min(6vw, 8vh), 72px)/1.25 'Winter Brush',
    serif;
  margin: 12px 0;
}
.chapter p {
  width: min(82%, 620px);
  margin: auto;
  text-wrap: balance;
  font:
    clamp(15px, 2.1vh, 21px)/1.8 'Microsoft YaHei',
    sans-serif;
}
.ride-actions {
  bottom: 4%;
}
.ride-actions img {
  margin: 0 auto 2vh;
  width: clamp(56px, 12vh, 110px);
  transform: rotate(-8deg);
  display: block;
  filter: drop-shadow(0 6px 9px #14346490);
}
.ride-actions div {
  display: flex;
  justify-content: center;
  gap: 10px;
}
.ride-actions button {
  border-radius: 32px;
  color: #342011;
  background: #ffdc93;
  border: 1px solid #fff2ba;
  padding: 11px 22px;
  font-size: 15px;
  cursor: pointer;
}
.ride-actions .back {
  color: #fff;
  background: #0c295897;
  border-color: #fff6;
}
.ride-actions button:hover {
  filter: brightness(1.14);
}
.ride-actions p {
  font-size: 12px;
  color: #e3efff;
  margin: 12px 0 0;
}
@media (prefers-reduced-motion: no-preference) {
  .words {
    animation: unfold 0.55s ease-out both;
  }
  @keyframes unfold {
    from {
      transform: translateY(10px);
      opacity: 0;
    }
  }
}
@media (max-height: 520px) {
  .ride-actions img,
  .ride-actions p {
    display: none;
  }
  .chapter h2 {
    font-size: 28px;
    margin: 4px;
  }
  .chapter {
    top: 4%;
  }
}
</style>
