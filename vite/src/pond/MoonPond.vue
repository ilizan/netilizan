<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createPond } from './pond'
import FullscreenButton from '../FullscreenButton.vue'
import GameNavigation from '../GameNavigation.vue'
import { createPondSound } from './sound'
import star from './art/star.svg'
import flower from './art/lotus.webp'
import bubble from './art/bubble.svg'

const modes = [
  { id: 'star', name: '喂星星', icon: star, tip: '点一点水面，喂小鱼吃星星' },
  { id: 'flower', name: '开荷花', icon: flower, tip: '轻轻一划，让荷花开满池塘' },
  { id: 'bubble', name: '戳泡泡', icon: bubble, tip: '戳一戳，泡泡会唱歌哦' },
]
const clips = import.meta.glob('./voice/*.mp3', { eager: true, query: '?url', import: 'default' })
const canvas = ref(null)
const stars = ref(0)
const singing = ref(0)
const selected = ref(modes[0])
const muted = ref(false)
const music = createPondSound()
const voice = new Audio()
const fingers = new Map()
let pond, started = false

function start() {
  if (muted.value || document.hidden) return
  started = true
  music.start()
}

function say(id) {
  if (muted.value || document.hidden) return
  voice.src = clips['./voice/' + id + '.mp3']
  voice.play().catch(() => {})
}

function listen() {
  start()
  say(stars.value === 5 ? 'whale' : selected.value.id)
}

function pause() {
  voice.pause()
  music.pause()
  fingers.clear()
}

function toggleSound() {
  muted.value = !muted.value
  if (muted.value) pause()
  else listen()
}

function choose(mode) {
  start()
  selected.value = mode
  pond.select(mode.id)
}

function touch(event) {
  const first = event.type === 'pointerdown'
  const { pointerId: id, clientX: x, clientY: y } = event
  if (first) {
    if (event.button !== 0) return
    canvas.value.setPointerCapture(id)
    const welcome = !started
    start()
    if (welcome) say('welcome')
  } else {
    const last = fingers.get(id)
    if (!last) return
    const distance = Math.hypot(x - last.x, y - last.y)
    if (distance < (selected.value.id === 'flower' ? 60 : 34) || event.timeStamp - last.time < 72) return
  }
  fingers.set(id, { x, y, time: event.timeStamp })
  const bounds = canvas.value.getBoundingClientRect()
  pond.touch(x - bounds.left, y - bounds.top, first)
}

function keyboardPlay() {
  start()
  pond.touch(canvas.value.clientWidth * .5, canvas.value.clientHeight * .48)
}

function visibility() {
  if (document.hidden) pause()
  else if (started) start()
}

onMounted(() => {
  pond = createPond(canvas.value, music, say, (count, note = 0) => {
    stars.value = count
    singing.value = note
  })
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('pagehide', pause)
  window.addEventListener('pageshow', visibility)
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', visibility)
  window.removeEventListener('pagehide', pause)
  window.removeEventListener('pageshow', visibility)
  pause()
  voice.removeAttribute('src')
  music.destroy()
  pond?.destroy()
})
</script>

<template>
  <main class="pond">
    <canvas ref="canvas" role="button" tabindex="0" :aria-label="selected.tip"
      @pointerdown="touch" @pointermove="touch"
      @lostpointercapture="fingers.delete($event.pointerId)"
      @keydown.enter.prevent="keyboardPlay" @keydown.space.prevent="keyboardPlay"
      @contextmenu.prevent></canvas>
    <header>
      <h1>月光荷塘</h1>
      <div class="constellation" role="status" :aria-label="`已点亮 ${stars} 颗星，共 5 颗`">
        <span v-for="n in 5" :key="n" :class="{ lit: stars >= n, singing: singing === n }">
          <img v-if="stars >= n" :src="star" alt="">
          <svg v-else viewBox="0 0 100 100" aria-hidden="true">
            <path d="M50 6L63 35L95 39L71 60L78 92L50 75L22 92L29 60L5 39L37 35Z" />
          </svg>
        </span>
      </div>
    </header>
    <GameNavigation class="home" dark>
      <RouterLink class="round" to="/" aria-label="返回首页">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M3 15 15 4q1-1 2 0l12 11M6 13v13q0 2 2 2h5v-8a3 3 0 0 1 6 0v8h5q2 0 2-2V13"/>
        </svg>
      </RouterLink>
    </GameNavigation>
    <div class="game-tools">
      <FullscreenButton class="round" />
      <button class="round" :aria-label="muted ? '开启声音' : '关闭声音'" @click="toggleSound">
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path d="M4 11h5l8-7v24l-8-7H4Z"/>
          <path v-if="muted" d="m22 12 7 8m-7 0 7-8"/>
          <path v-else d="M22 10a9 9 0 0 1 0 12M26 6a15 15 0 0 1 0 20"/>
        </svg>
      </button>
    </div>
    <footer>
      <button class="hint" aria-label="听玩法提示" :disabled="muted" @click="listen">
        <svg v-if="!muted" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M4 11h5l8-7v24l-8-7H4ZM22 10a9 9 0 0 1 0 12M26 6a15 15 0 0 1 0 20"/>
        </svg>
        <span aria-live="polite">{{ stars === 5 ? '听，鲸鱼在唱你的歌！' : selected.tip }}</span>
      </button>
      <div class="modes" role="group" aria-label="选择玩法">
        <button v-for="mode in modes" :key="mode.id" class="round" :class="mode.id"
          :aria-label="mode.name" :title="mode.name" :aria-pressed="selected.id === mode.id"
          @click="choose(mode)">
          <img :src="mode.icon" alt="">
        </button>
      </div>
    </footer>
  </main>
</template>

<style scoped src="./pond.css"></style>
