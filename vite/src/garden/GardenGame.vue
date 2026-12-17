<script setup>
import { onBeforeUnmount, ref, computed } from 'vue'
import confetti from 'canvas-confetti'
import { useSound } from '../play/useSound'
import Icon from '../game/GameIcon.vue'
import FullscreenButton from '../FullscreenButton.vue'
import GameNavigation from '../GameNavigation.vue'
import WingLibrary from './WingLibrary.vue'
import Butterfly from './Butterfly.vue'
import DewDrop from './DewDrop.vue'
import { labels, paints, mix } from './colors'

// Keep the first three paint sounds ready for the first tap.
const clips = {
  ...import.meta.glob('./voice/{red,yellow,blue}.mp3', { eager: true, query: '?inline', import: 'default' }),
  ...import.meta.glob(['./voice/*.mp3', '!./voice/{red,yellow,blue}.mp3'], { eager: true, query: '?url', import: 'default' }),
}
const { muted, toggle, play } = useSound('garden', clips)
const colors = Object.keys(labels)
const phase = ref('first')
const left = ref('pearl')
const right = ref('pearl')
const result = ref('')
const flock = ref([])
const canvas = ref(null)
const moving = ref(null)
const trail = ref(null)
const landing = ref(null)
const messages = {
  first: '选一滴颜色，给蝴蝶穿上花衣裳',
  second: '再选一滴，会变成什么颜色？',
  mixing: '两种颜色，变一变…',
  fly: '轻轻点一下，放飞小蝴蝶',
  win: '六只小蝴蝶，变出彩虹啦！',
}
const hint = computed(() => phase.value === 'mixing' ? result.value || right.value : phase.value)
const text = computed(() => phase.value === 'mixing' && result.value
  ? labels[left.value] + ' ＋ ' + labels[right.value] + ' ＝ ' + labels[result.value]
  : messages[phase.value])
const ready = computed(() => phase.value === 'fly')
let timer, pointer, spray, settle

function butterflies(x, y, big = false) {
  spray ??= confetti.create(canvas.value, { resize:true, disableForReducedMotion:true })
  spray({
    origin: { x, y }, startVelocity: big ? 37 : 16, ticks: big ? 160 : 65, gravity: .57,
    particleCount: big ? 128 : 22, shapes: ['star','circle'], spread: big ? 135 : 360,
    colors: ['#ff97b4','#ffdc52','#a4fbe8','#fff8d2','#79cee8','#d999fe'],
  })
}

function choose(color) {
  if (phase.value !== 'first' && phase.value !== 'second') return
  clearTimeout(timer)
  play('drop', color, paints.indexOf(color))
  const box = landing.value.getBoundingClientRect()
  const first = phase.value === 'first'
  butterflies((box.left + box.width * (first ? .28 : .72)) / innerWidth, (box.top + box.height * .46) / innerHeight)
  if (first) {
    left.value = color
    phase.value = 'second'
    timer = setTimeout(() => play(null, 'second'), 1050)
  } else {
    right.value = color
    phase.value = 'mixing'
    timer = setTimeout(() => {
      result.value = mix(left.value, right.value)
      play('mix', result.value, colors.indexOf(result.value))
      butterflies(.5, .41)
      timer = setTimeout(() => {
        phase.value = 'fly'
        play(null, 'fly')
      }, 1250)
    }, 960)
  }
}

function hold(event, color) {
  if (event.button !== 0 || pointer || phase.value === 'mixing') return
  event.currentTarget.setPointerCapture(event.pointerId)
  pointer = { id:event.pointerId, color, x:event.clientX, y:event.clientY }
  play('tap', null, paints.indexOf(color))
}

function drag(event) {
  if (pointer?.id !== event.pointerId) return
  const x = event.clientX - pointer.x, y = event.clientY - pointer.y
  moving.value = { color:pointer.color, style:{transform:`translate(${x}px,${y}px) scale(1.08)`} }
}

function release(event) {
  if (pointer?.id !== event.pointerId) return
  const color = pointer.color
  pointer = moving.value = null
  if (event.type === 'pointerup') choose(color)
}

function fresh() {
  phase.value = 'first'
  left.value = right.value = 'pearl'
  result.value = ''
}

function launch() {
  if (!ready.value) return
  const color = result.value
  flock.value.push(color)
  const done = flock.value.length === 6
  play('fly')
  butterflies(.5, .46, done)
  fresh()
  if (done) {
    phase.value = 'win'
    timer = setTimeout(() => play('win', 'win'), 580)
  }
}

function restart() {
  clearTimeout(timer)
  clearTimeout(settle)
  trail.value = null
  flock.value = []
  fresh()
  play('tap', 'first')
}

function guide(event) {
  if (event.type === 'pointerdown') {
    event.currentTarget.setPointerCapture(event.pointerId)
    play('tap', null, Math.floor(Math.random() * 6))
    butterflies(event.clientX / innerWidth, event.clientY / innerHeight)
  } else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
  clearTimeout(settle)
  const x = Math.max(.25, Math.min(.75, event.clientX / innerWidth))
  const y = Math.max(.32, Math.min(.55, event.clientY / innerHeight))
  trail.value = { x, y }
  settle = setTimeout(() => { trail.value = null }, 2200)
}

function position(i) {
  const angle = Math.PI * i / 3
  const style = { '--i':i, '--side': i % 2 ? 1 : -1, '--row': Math.floor(i/2)-1 }
  if (trail.value) {
    style.left = trail.value.x * 100 + 17 * Math.cos(angle) + '%'
    style.top = trail.value.y * 100 + 15 * Math.sin(angle) + '%'
  }
  return style
}

function touchWing() {
  if (ready.value) return launch()
  if (phase.value === 'mixing') return
  // An easy alternative to aiming at a particular drop.
  choose(paints[Math.floor(Math.random() * paints.length)])
}

function greet(event, i) {
  play('tap', null, i)
  const r = event.currentTarget.getBoundingClientRect()
  butterflies((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight)
}

onBeforeUnmount(() => {
  clearTimeout(timer)
  clearTimeout(settle)
  spray?.reset()
})
</script>

<template>
  <main class="garden" :data-phase="phase">
    <WingLibrary />
    <div class="fairy-dust" aria-hidden="true">
      <i v-for="n in 28" :key="n" :style="{ left: n*61.8%100+'%', top: 8+n*n*6.23%84+'%', animationDelay: -n*.71+'s' }"/>
    </div>
    <div v-if="phase==='win'" class="rainbow" aria-hidden="true" @pointerdown="guide" @pointermove="guide"></div>
    <header>
      <GameNavigation>
        <RouterLink class="control" to="/" aria-label="返回首页"><Icon name="home"/></RouterLink>
      </GameNavigation>
      <h1>彩蝶花园</h1>
      <div class="game-tools">
        <FullscreenButton class="control" />
        <button class="control" :aria-label="muted ? '开启声音' : '关闭声音'" @click="toggle(hint)">
          <Icon :name="muted ? 'muted' : 'sound'"/>
        </button>
      </div>
    </header>
    <div class="collection" role="status" :aria-label="`已放飞 ${flock.length} 只蝴蝶，共 6 只`">
      <span v-for="n in 6" :key="n" :class="flock[n-1]">
        <svg viewBox="0 0 40 32" aria-hidden="true">
          <path d="M20 13C14 1-1-4 2 7Q3 15 10 17C-4 27 19 36 20 19C21 36 44 27 30 17Q37 15 38 7C41-4 26 1 20 13Z"/>
        </svg>
      </span>
    </div>
    <div v-for="(color,i) in flock" :key="i" class="flight" :style="position(i)">
      <button :aria-label="labels[color]+'蝴蝶'" @click="greet($event,i)">
        <Butterfly :left="color"/>
      </button>
    </div>
    <button v-if="phase!=='win'" ref="landing" class="hero" :key="flock.length"
      :aria-label="ready ? '放飞蝴蝶' : '给蝴蝶染色'" @click="touchWing">
      <Butterfly :left :right :result/>
    </button>
    <footer>
      <button class="tip" :disabled="muted" aria-label="听提示" @click="play(null, hint)">
        <Icon :name="muted ? 'muted' : 'sound'"/><span aria-live="polite">{{ text }}</span>
      </button>
      <div class="palette">
        <button v-if="phase==='win'" class="go" @touchend.prevent="restart" @click="restart"><Icon name="replay"/>再玩一次</button>
        <button v-else-if="ready" class="go" @touchend.prevent="launch" @click="launch">
          <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"><path d="M5 21 16 10 27 21M16 10V28M7 7 16 1 25 7"/></svg>放飞
        </button>
        <template v-else>
          <button v-for="color in paints" :key="color" class="dew" :aria-label="labels[color]"
            :class="{ moving:moving?.color===color }"
            :style="moving?.color===color ? moving.style : null"
            @pointerdown="hold($event,color)" @pointermove="drag"
            @pointerup="release" @pointercancel="release" @lostpointercapture="release"
            @click="!$event.detail && choose(color)">
            <DewDrop :color/>
          </button>
        </template>
      </div>
    </footer>
    <canvas ref="canvas" aria-hidden="true"></canvas>
  </main>
</template>

<style scoped src="./garden.css"></style>
