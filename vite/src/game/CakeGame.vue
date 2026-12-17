<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import confetti from 'canvas-confetti'
import { useAudio } from './useAudio'
import { categories, labels, emptyCake, addIngredient } from './recipe'
import IngredientArt from './IngredientArt.vue'
import GameIcon from './GameIcon.vue'
import FullscreenButton from '../FullscreenButton.vue'
import GameNavigation from '../GameNavigation.vue'
import Kitchen from './Kitchen.vue'
import Bunny from './Bunny.vue'
import Piece from './Piece.vue'
import Cake from './Cake.vue'

const { play, toggle, muted } = useAudio()
const phase = ref('make')
const tab = ref(categories[0])
const recipe = ref(emptyCake())
const history = ref([])
const bites = ref(0)
const motion = ref('')
const cake = ref(null)
const chef = ref(null)
const canvas = ref(null)
const flying = ref(null)
const dragging = ref(null)
const hint = ref('fruit')
const messages = {
  fruit: '点一点水果，放到蛋糕上吧！', cream: '选一种你喜欢的奶油吧！',
  decorate: '选一个可爱的装饰吧！', done: '点一下小勾勾，就做好啦！',
  more: '还可以选奶油和装饰哦！', candle: '点一下蜡烛，许个愿吧！',
  eat: '点一下蛋糕，请小兔子吃吧！', yum: '真好吃，谢谢你！',
}
const action = computed(() => ({
  wish: ['许个愿', 'wish'], feed: ['请小兔吃', 'eat'], end: ['再做一个', 'replay'],
}[phase.value]))
let id = 0
let reaction, flightTimer, biteTimer, sprinkle, pointer
let skipClick = false

function react(value) {
  clearTimeout(reaction)
  motion.value = value
  reaction = setTimeout(() => { motion.value = '' }, value === 'eating' ? 1200 : 1100)
}

function celebrate(big = false) {
  sprinkle ??= confetti.create(canvas.value, { resize: true, disableForReducedMotion: true })
  const rect = cake.value.getBoundingClientRect()
  sprinkle({
    particleCount: big ? 108 : 15, spread: big ? 105 : 70,
    origin: { x: (rect.left + rect.width / 2) / innerWidth, y: (rect.top + rect.height * .42) / innerHeight },
    startVelocity: big ? 38 : 16, ticks: big ? 115 : 41, gravity: .72, scalar: big ? 1.24 : .85,
    colors: ['#ff7999', '#fff3a2', '#ffb336', '#6ddfd6', '#c093ff'],
    shapes: ['star', 'circle'],
  })
}

function pickCategory(group) {
  pointer = null
  dragging.value = null
  tab.value = group
  hint.value = group.id
  play('tab', group.id)
}

function place(name, point) {
  if (phase.value !== 'make') return
  const cream = tab.value.id === 'cream'
  const old = recipe.value
  if (!cream || name !== old.cream) {
    history.value.push(old)
    if (history.value.length > 40) history.value.shift()
  }
  recipe.value = addIngredient(old, name, ++id, point)
  const count = recipe.value.pieces.length
  if (count >= 3) hint.value = 'done'
  else if (count) hint.value = 'more'
  else hint.value = 'fruit'
  play(cream ? 'cream' : 'place', name, [1, 3].includes(count) && !cream ? hint.value : null)
  if (cream || count % 3 === 0) {
    react('happy')
    celebrate()
  }
}

function undo() {
  if (history.value.length) {
    recipe.value = history.value.pop()
    play('undo', 'undo')
    hint.value = tab.value.id
  }
}

function pointOnCake(x, y) {
  const rect = cake.value.getBoundingClientRect()
  return { x: (x - rect.left) * 600 / rect.width, y: (y - rect.top) * 440 / rect.height }
}

function grab(e, name) {
  if (!e.isPrimary || e.button !== 0 || pointer) return
  skipClick = false
  pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, name }
  e.currentTarget.setPointerCapture(e.pointerId)
}

function move(e) {
  if (pointer?.id !== e.pointerId) return
  if (!dragging.value && Math.hypot(pointer.x - e.clientX, pointer.y - e.clientY) < 10) return
  dragging.value = { name: pointer.name, x: e.clientX, y: e.clientY }
}

function release(e) {
  if (pointer?.id !== e.pointerId) return
  const { name, x, y } = pointer
  pointer = null
  skipClick = !!dragging.value
  dragging.value = null
  if (skipClick && e.type === 'pointerup') {
    // A child's finger often moves a little during a tap.
    if (Math.hypot(x - e.clientX, y - e.clientY) < 28) return place(name)
    const point = pointOnCake(e.clientX, e.clientY)
    if (point.x > -90 && point.x < 690 && point.y > -100 && point.y < 530) place(name, point)
  }
}

function taste() {
  if (biteTimer) return
  const rect = chef.value.getBoundingClientRect()
  const start = cake.value.getBoundingClientRect()
  flying.value = {
    name: recipe.value.pieces.at(-1 - bites.value)?.name ?? recipe.value.cream,
    style: {
      left: start.left + start.width * .46 + 'px', top: start.top + start.height * .5 + 'px',
      '--x': rect.left + rect.width * .55 - start.left - start.width * .46 + 'px',
      '--y': rect.top + rect.height * .66 - start.top - start.height * .5 + 'px',
    },
  }
  bites.value++
  play('eat')
  flightTimer = setTimeout(() => {
    flying.value = null
    react('eating')
    if (bites.value === 3) {
      phase.value = 'end'
      hint.value = 'yum'
      celebrate(true)
      play('finish', 'yum', 'again')
    }
  }, 540)
  biteTimer = setTimeout(() => { biteTimer = null }, 610)
}

function advance() {
  if (phase.value === 'make') {
    if (!history.value.length) {
      play('bunny', 'fruit')
      tab.value = categories[0]
      hint.value = 'fruit'
      return
    }
    pointer = null
    dragging.value = null
    phase.value = 'wish'
    hint.value = 'candle'
    react('happy')
    celebrate(true)
    play('finish', 'ready', 'candle')
  } else if (phase.value === 'wish') {
    phase.value = 'feed'
    hint.value = 'eat'
    celebrate(true)
    play('blow', 'bravo', 'eat')
  } else if (phase.value === 'feed') {
    taste()
  } else {
    clearTimeout(biteTimer)
    biteTimer = null
    recipe.value = emptyCake()
    history.value = []
    bites.value = 0
    phase.value = 'make'
    tab.value = categories[0]
    hint.value = 'fruit'
    react('waving')
    play('replay', 'welcome', 'fruit')
  }
}

function talk() {
  if (phase.value === 'feed') return taste()
  react('waving')
  play('bunny', phase.value === 'make' ? 'hello' : 'bravo', hint.value)
}

function tapCake(event) {
  if (phase.value !== 'make') return advance()
  const choices = tab.value.items
  const index = choices.indexOf(recipe.value.pieces.at(-1)?.name) + 1
  const name = tab.value.id === 'cream'
    ? choices[(choices.indexOf(recipe.value.cream) + 1) % choices.length]
    : choices[index % choices.length]
  place(name, event.detail ? pointOnCake(event.clientX, event.clientY) : undefined)
}

onBeforeUnmount(() => {
  clearTimeout(reaction)
  clearTimeout(flightTimer)
  clearTimeout(biteTimer)
  sprinkle?.reset()
})
</script>

<template>
  <main class="bakery" :class="'phase-' + phase" :data-phase="phase">
    <IngredientArt />
    <Kitchen />
    <header class="game-header">
      <GameNavigation>
        <RouterLink class="small-control" to="/" aria-label="返回首页"><GameIcon name="home"/></RouterLink>
      </GameNavigation>
      <h1><img src="./art/logo.svg" alt="小兔蛋糕屋" /></h1>
      <div class="game-tools">
        <FullscreenButton class="small-control" />
        <button class="small-control" :aria-label="muted ? '开启声音' : '关闭声音'" @click="toggle(hint)">
          <GameIcon :name="muted ? 'muted' : 'sound'" />
        </button>
      </div>
    </header>
    <button class="hint" :aria-label="(muted ? '提示，' : '听提示，') + messages[hint]" @click="muted ? react('waving') : play('tab', hint)">
      <GameIcon :name="muted ? 'muted' : 'sound'" />
      <span aria-live="polite">{{ messages[hint].replace('，', '，\n') }}</span>
    </button>
    <div class="stage">
      <button class="bunny" ref="chef" :aria-label="phase === 'feed' ? '喂小兔吃一口' : '和小兔打招呼'" @click="talk">
        <Bunny :happy="motion==='happy'" :eating="motion==='eating'" :waving="motion==='waving'" />
        <span v-if="motion" class="love"><Piece name="heart" /></span>
      </button>
      <button ref="cake" class="platter" :class="{ hover: dragging }" :aria-label="action?.[0] ?? '给蛋糕加配料'" @click="tapCake">
        <Cake :recipe :phase :bites />
        <span v-if="phase === 'end'" class="medal"><Piece name="star" /></span>
      </button>
      <span class="shine a"></span><span class="shine b"></span><span class="shine c"></span>
    </div>
    <div v-if="phase === 'make'" class="tray">
      <div class="tabs" role="group" aria-label="选择配料种类">
        <button v-for="group in categories" :key="group.id" :aria-pressed="tab.id===group.id"
          @click="pickCategory(group)">
          <Piece :name="group.items[0]" />{{ group.label }}
        </button>
      </div>
      <div class="shelf">
        <button class="back-step" :disabled="!history.length" aria-label="撤回上一步" @click="undo"><GameIcon name="undo"/></button>
        <div class="choices" role="group" :aria-label="tab.label">
          <button v-for="name in tab.items" :key="name" :aria-label="labels[name]"
            :class="{ chosen: name===recipe.cream, suggest: name==='strawberry' && !recipe.pieces.length }"
            @pointerdown="grab($event, name)"
            @pointermove="move" @pointerup="release" @pointercancel="release" @lostpointercapture="release"
            @click="!skipClick || !$event.detail ? place(name) : null">
            <Piece :name />
          </button>
        </div>
        <button class="finish" aria-label="做好啦" :class="{ pulse: hint==='done' }" @click="advance"><GameIcon name="check"/></button>
      </div>
    </div>
    <div v-else class="party">
      <button class="next" @click="advance"><GameIcon :name="action[1]"/>{{ action[0] }}</button>
      <div class="dots" v-if="phase==='feed'" aria-label="吃三口蛋糕">
        <Piece v-for="n in 3" :key="n" name="heart" :class="{ empty:n>bites }"/>
      </div>
    </div>
    <div v-if="dragging" class="dragged" :style="{left:dragging.x+'px', top:dragging.y+'px'}">
      <Piece :name="dragging.name"/>
    </div>
    <div v-if="flying" class="bite" :style="flying.style"><Piece :name="flying.name"/></div>
    <canvas ref="canvas" class="confetti" aria-hidden="true"></canvas>
  </main>
</template>

<style scoped src="./game.css"></style>
