<script setup>
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

const props = defineProps({ paused: Boolean, reduced: Boolean })
const sky = ref(null)
const team = ref(null)
const trail = ref(null)
const id = useId()
const paint = (name) => 'url(#' + id + '-' + name + ')'
const gifts = [
  { transform: 'translate(34 58) rotate(-14)', color: '#237a77', ribbon: '#ffcf6c' },
  { transform: 'translate(70 48) rotate(8)', color: '#e74b35', ribbon: '#ffdb85' },
  { transform: 'translate(93 63) rotate(-9) scale(.83)', color: '#ffe6af', ribbon: '#a02127' },
]
const visible = ref(true)
let observer, visibility, frame, ctx, width, height, length, last
let progress = 0.69

function resize() {
  width = sky.value.clientWidth
  height = sky.value.clientHeight
  length = team.value.clientWidth
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  trail.value.width = Math.round(width * dpr)
  trail.value.height = Math.round(height * dpr)
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
}

// The runners and the trailing stardust follow the same arc, even on resize.
function position(t) {
  const travel = width + length
  const x = travel * t - length / 2
  const phase = t * 2 * Math.PI
  const y = height * (0.56 - 0.1 * Math.sin(phase)) + 3 * Math.sin(4 * phase)
  const tilt = Math.atan(
    ((-height * 0.1 * Math.cos(phase) + 12 * Math.cos(4 * phase)) * 2 * Math.PI) / travel,
  )
  return { x, y, tilt }
}

function drawTrail(t) {
  const samples = []
  for (let i = 0; i <= 56; i++) {
    const { x, y, tilt } = position(t - i * 0.0032)
    samples.push({
      x: x - length * (0.43 * Math.cos(tilt) + 0.11 * Math.sin(tilt)),
      y: y + length * (0.11 * Math.cos(tilt) - 0.43 * Math.sin(tilt)),
    })
  }
  const light = ctx.createLinearGradient(samples[0].x, 0, samples.at(-1).x, 0)
  light.addColorStop(0, '#fff6b9')
  light.addColorStop(0.32, '#ffc95899')
  light.addColorStop(1, '#ffb84300')
  ctx.strokeStyle = light
  for (const [lineWidth, alpha] of [
    [10, 0.09],
    [4, 0.24],
    [1, 0.95],
  ]) {
    ctx.lineWidth = lineWidth
    ctx.globalAlpha = alpha
    ctx.beginPath()
    samples.forEach(({ x, y }) => ctx.lineTo(x, y))
    ctx.stroke()
  }
  for (let i = 0; i < 74; i++) {
    const age = (t * 5.55 + i * 0.618) % 1
    const sample = samples[Math.floor(age * 56)]
    const x = sample.x + Math.cos(i * 19) * 4
    const y = sample.y + Math.sin(i * 27) * (4 + age * 24) + age * age * 15
    const r = (0.9 + Math.sin(i * 41 + t * 39) * 0.55) * (1 - age * 0.52)
    ctx.fillStyle = i % 3 ? '#fff8d5' : '#ffbd50'
    ctx.globalAlpha = 1 - age
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    if (i % 6) continue
    ctx.beginPath()
    ctx.moveTo(x, y - r * 5)
    ctx.lineTo(x + r, y - r)
    ctx.lineTo(x + r * 4, y)
    ctx.lineTo(x + r, y + r)
    ctx.lineTo(x, y + r * 5)
    ctx.lineTo(x - r, y + r)
    ctx.lineTo(x - r * 4, y)
    ctx.lineTo(x - r, y - r)
    ctx.fill()
  }
}

function fly(now) {
  const elapsed = last ? Math.min(now - last, 100) : 0
  last = now
  const duration = props.reduced ? 28000 : Math.max(6500, Math.min(12500, (width + length) * 6))
  progress = (progress + elapsed / duration) % 1
  const { x, y, tilt } = position(progress)
  team.value.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${tilt}rad)`
  if (ctx && !props.reduced) {
    ctx.clearRect(0, 0, width, height)
    drawTrail(progress)
    // Let the last sparks leave the right edge as the team reappears on the left.
    if (progress < 0.2) drawTrail(progress + 1)
  }
  frame = requestAnimationFrame(fly)
}

function playback() {
  cancelAnimationFrame(frame)
  last = null
  if (!props.paused && visible.value) frame = requestAnimationFrame(fly)
}

watch([() => props.paused, visible], playback)
onMounted(() => {
  ctx = trail.value.getContext('2d')
  observer = new ResizeObserver(resize)
  observer.observe(sky.value)
  visibility = new IntersectionObserver(([entry]) => (visible.value = entry.isIntersecting))
  visibility.observe(sky.value)
  resize()
  playback()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer.disconnect()
  visibility.disconnect()
})
</script>

<template>
  <div
    ref="sky"
    class="sleigh-flight"
    :class="{ resting: paused || !visible || reduced }"
    aria-hidden="true"
  >
    <canvas v-show="!reduced" ref="trail"></canvas>
    <svg
      ref="team"
      class="team"
      viewBox="0 0 389 134"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      <defs>
        <linearGradient :id="id + '-velvet'" x2=".25" y2="1">
          <stop stop-color="#f66c44" />
          <stop offset=".48" stop-color="#cb292a" />
          <stop offset="1" stop-color="#801323" />
        </linearGradient>
        <linearGradient :id="id + '-gold'" x2=".5" y2="1">
          <stop stop-color="#fffad9" />
          <stop offset=".45" stop-color="#f1b44d" />
          <stop offset=".7" stop-color="#ffea94" />
          <stop offset="1" stop-color="#c98034" />
        </linearGradient>
        <linearGradient :id="id + '-fur'" x2=".22" y2="1">
          <stop stop-color="#ffdc97" />
          <stop offset=".45" stop-color="#cb7d3e" />
          <stop offset=".79" stop-color="#a5542e" />
          <stop offset="1" stop-color="#6c3427" />
        </linearGradient>
        <radialGradient :id="id + '-glow'">
          <stop stop-color="#fff5bf" />
          <stop offset=".26" stop-color="#ff9b56" />
          <stop offset="1" stop-color="#ee692f" stop-opacity="0" />
        </radialGradient>
      </defs>

      <!-- Harness, presents and the curled brass runners. -->
      <path d="M104 80Q167 111 216 71Q279 99 338 55" stroke="#a32821" stroke-width="3.4" />
      <path d="M104 79Q167 110 216 70Q279 98 338 54" stroke="#ffdf85" stroke-width="1.6" />
      <g :stroke="paint('gold')" stroke-width="4.2">
        <path
          d="M57 93Q51 111 29 110M94 94Q100 114 120 106M18 110H108Q132 110 137 96C141 82 123 85 128 94"
        />
        <path d="M30 106H109Q122 105 125 100" stroke-width="1.6" />
      </g>
      <path d="M15 59Q67 52 115 76L112 91H35Z" fill="#631321" />
      <g v-for="(gift, i) in gifts" :key="i" :transform="gift.transform">
        <path d="M-19 -14H19V18H-19Z" :fill="gift.color" stroke="#fff2c2" stroke-width="1.2" />
        <path d="M11-14 19-11V18L11 16ZM-18-10H19V-7H-18Z" fill="#5d172735" />
        <rect x="-21" y="-16" width="42" height="6" rx="1.6" :fill="gift.color" stroke="#ffe0a9" />
        <path d="M-5-16H2V18H-5Z" :fill="gift.ribbon" />
        <path
          d="M-2-16C-22-18-14-35-2-16C1-32 19-20-2-16Z"
          :stroke="gift.ribbon"
          stroke-width="3.3"
        />
      </g>
      <path
        d="M4 51C26 41 31 64 47 69Q68 76 103 70C98 59 115 56 119 67Q126 84 108 98L43 99Q24 99 21 79Q18 58 5 61Z"
        :fill="paint('velvet')"
        :stroke="paint('gold')"
        stroke-width="2.6"
      />
      <path
        d="M6 56Q19 50 29 67Q38 84 74 80T112 69Q111 64 108 67M34 93Q65 96 108 94"
        :stroke="paint('gold')"
        stroke-width="2.2"
      />
      <path d="M69 78 72 85 79 87 72 89 69 97 66 89 59 87 66 85Z" fill="#ffe597" />
      <path d="M56 88Q46 89 40 82M82 88Q94 88 100 82" stroke="#e8af64" stroke-width="1.6" />

      <!-- Two different gait phases, with the lower legs hinged at the knees. -->
      <g
        v-for="i in 2"
        :key="i"
        :transform="i === 1 ? 'translate(129 21) scale(.91)' : 'translate(249 0)'"
      >
        <g class="deer" :class="{ follower: i === 1 }">
          <g v-for="side in ['far', 'near']" :key="side" :class="side" stroke-width="6">
            <g transform="translate(37 68)">
              <g class="hind">
                <path d="M0 0Q-8 14-20 19" stroke-width="8" />
                <g transform="translate(-20 19)">
                  <g class="hock">
                    <path d="M0 0-13 16" stroke-width="5" />
                    <path d="M-12 15-15 19" stroke="#401e21" />
                  </g>
                </g>
              </g>
            </g>
            <g transform="translate(76 68)">
              <g class="fore">
                <path d="M0 0Q4 12 18 15" stroke-width="7" />
                <g transform="translate(18 15)">
                  <g class="knee">
                    <path d="M0 0 13 13" stroke-width="5" />
                    <path d="M12 12 15 16" stroke="#401e21" />
                  </g>
                </g>
              </g>
            </g>
          </g>
          <path d="M29 59C17 47 17 54 9 48Q11 67 27 64" fill="#ffe5bb" stroke="#f5bd74" />
          <path
            d="M21 65Q22 50 44 52Q68 57 76 49L92 31L106 44Q93 51 91 62Q90 78 75 79L46 77Q27 86 21 65Z"
            :fill="paint('fur')"
            stroke="#ffe2a7"
            stroke-width="1.4"
          />
          <path d="M102 42Q90 59 91 64L87 62 86 70 83 68 79 77Q63 70 92 39" fill="#ffe7b2" />
          <path d="M79 46Q81 56 97 55" stroke="#b52328" stroke-width="6" />
          <circle cx="91" cy="59" r="4" fill="#ffe885" stroke="#bc6e30" stroke-width="1.3" />
          <path d="M39 58h.2m7 4h.1m6-3h.1m-19 5h.1" stroke="#ffdf9f" stroke-width="3" />
          <g :stroke="paint('gold')" stroke-width="3.5">
            <path d="M96 36Q95 18 81 20Q67 22 62 8M78 20Q74 15 75 7M91 23Q86 15 88 6" />
            <path d="M101 34Q105 25 100 18L98 8M102 22Q110 16 109 9" stroke-width="2.8" />
          </g>
          <path
            d="M93 36Q78 22 72 29Q75 42 91 43"
            fill="#b85b37"
            stroke="#ffe3b4"
            stroke-width="2"
          />
          <path
            d="M88 40C88 27 108 23 114 34Q118 39 126 37L128 44Q121 54 107 49Q89 53 88 40Z"
            :fill="paint('fur')"
            stroke="#ffe2a7"
            stroke-width="1.4"
          />
          <path d="M112 45Q116 39 128 39L127 45Q120 52 109 48Z" fill="#ffebc7" />
          <circle cx="106" cy="36" r="2.7" fill="#301d26" />
          <circle cx="105" cy="35" r=".9" fill="#fff" />
          <circle v-if="i === 2" cx="128" cy="39" r="13" :fill="paint('glow')" />
          <ellipse cx="127" cy="39" rx="4.8" ry="4" :fill="i === 2 ? '#f82f34' : '#472431'" />
          <circle cx="126" cy="38" r="1.1" fill="#fff1ca" />
        </g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.sleigh-flight {
  position: absolute;
  z-index: 4;
  inset: 0 0 auto;
  height: clamp(100px, min(15vh, 12vw), 156px);
  overflow: hidden;
  pointer-events: none;
}
.sleigh-flight canvas,
.team {
  position: absolute;
  left: 0;
  top: 0;
}
.sleigh-flight canvas {
  width: 100%;
  height: 100%;
}
.team {
  width: clamp(128px, min(16vw, 26vh), 260px);
  height: auto;
  overflow: visible;
  transform: translateX(-110%);
  filter: drop-shadow(0 3px 3px #08172d70) drop-shadow(0 0 8px #ffd67744);
}
.deer {
  --offset: 0s;
  animation: bound 0.68s ease-in-out var(--offset) infinite;
}
.follower {
  --offset: -0.26s;
}
.near {
  stroke: #c78045;
  --delay: var(--offset);
}
.far {
  stroke: #82402c;
  --delay: calc(var(--offset) - 0.14s);
}
.fore,
.hind,
.knee,
.hock {
  transform-origin: 0 0;
  animation: stride 0.68s ease-in-out var(--delay) infinite;
}
.hind {
  animation-direction: reverse;
}
.knee {
  animation-name: fold;
}
.hock {
  animation-name: flex;
}
.resting * {
  animation-play-state: paused;
}
@media (max-width: 760px) {
  .sleigh-flight {
    height: 96px;
  }
  .team {
    width: min(34vw, 150px);
  }
}
@keyframes bound {
  0%,
  100% {
    transform: translateY(-4px);
  }
  50% {
    transform: translateY(4px);
  }
}
@keyframes stride {
  0%,
  100% {
    transform: rotate(-23deg);
  }
  46% {
    transform: rotate(31deg);
  }
  78% {
    transform: rotate(-8deg);
  }
}
@keyframes fold {
  0%,
  100% {
    transform: rotate(1deg);
  }
  57% {
    transform: rotate(82deg);
  }
}
@keyframes flex {
  0%,
  100% {
    transform: rotate(38deg);
  }
  59% {
    transform: rotate(-44deg);
  }
}
</style>
