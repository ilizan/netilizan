<script setup>
import { computed, onBeforeUnmount, ref, shallowReactive, shallowRef } from 'vue'
import confetti from 'canvas-confetti'
import { useAudio } from '../game/useAudio'
import FullscreenButton from '../FullscreenButton.vue'
import GameNavigation from '../GameNavigation.vue'
import Icon from '../game/GameIcon.vue'
import IngredientArt from '../game/IngredientArt.vue'
import Sweet from '../game/Piece.vue'
import { done, menus } from './menu'
import Sign from './Sign.vue'
import Storefront from './Storefront.vue'
import Bell from './Bell.vue'

const props = defineProps({
  shop: String, view: String, book: Object, clips: Object,
  food: Object, piece: Object, friend: Object,
})
const { shop, book } = props
const menu = menus[shop]
const { categories, labels } = book
const { play, muted, toggle } = useAudio(shop, props.clips)
const phase = ref('make')
const progress = ref(0)
const bites = ref(0)
const rounds = ref(0)
const recipe = shallowRef(book.emptyRecipe())
const history = shallowReactive([])
const tab = shallowRef(categories[0])
const hint = ref(tab.value.id)
const line = computed(() => hint.value === 'done' ? done : menu.lines[hint.value])
const action = computed(() => ({
  special: menu.steps[Math.min(progress.value, 2)], feed: menu.serve, end: '再做一个',
}[phase.value]))
const stamp = computed(() => ['star', 'heart', 'flower', 'bow', 'rainbow'][rounds.value % 5])
const plate = ref(null)
const chef = ref(null)
const canvas = ref(null)
const motion = ref('')
const flying = ref(null)
const dragging = ref(null)
const ringing = ref(false)
const busy = ref(false)
let pointer, reaction, timer, sprinkle, ringTimer
let id = 0
let skipClick = false

function react(value) {
  clearTimeout(reaction)
  motion.value = value
  reaction = setTimeout(() => { motion.value = '' }, 1050)
}

function celebrate(big = false) {
  sprinkle ??= confetti.create(canvas.value, { resize: true, disableForReducedMotion: true })
  const { left, top, width, height } = plate.value.getBoundingClientRect()
  sprinkle({
    particleCount: big ? 100 : 16, spread: big ? 111 : 74, ticks: big ? 117 : 43,
    origin: { x: (left + width / 2) / innerWidth, y: (top + height * .46) / innerHeight },
    startVelocity: big ? 36 : 16, gravity: .76, scalar: big ? 1.26 : .82,
    colors: ['#ff698c', '#ffdf48', '#ff923a', '#43d8af', '#b182ff', '#fff4bb'],
    shapes: ['star', 'circle'],
  })
}

function pick(group) {
  cancelDrag()
  tab.value = group
  hint.value = group.id
  play('tab', hint.value)
}

function add(name, point, surprise = false) {
  if (phase.value !== 'make') return
  const next = book.addIngredient(recipe.value, name, id + 1, point)
  if (next === recipe.value) {
    hint.value = history.length ? 'done' : categories[0].id
    play('tab', name, hint.value)
    return
  }
  id++
  history.push(recipe.value)
  // Keep the starting recipe so undo always leads back to an empty worktop.
  if (history.length > 40) history.splice(1, 1)
  recipe.value = next
  hint.value = 'done'
  play(surprise ? 'bell' : 'place', name, history.length === 3 ? 'done' : null)
  if (surprise || id % 3 === 0) {
    react('happy')
    celebrate()
  }
}

function surprise() {
  if (ringing.value) return
  ringing.value = true
  ringTimer = setTimeout(() => { ringing.value = false }, 560)
  const items = categories.flatMap(group => group.items)
    .filter(name => !book.selected?.(recipe.value, name) && name !== recipe.value.pieces.at(-1)?.name)
  add(items[Math.floor(Math.random() * items.length)], undefined, true)
}

function undo() {
  if (!history.length) return
  recipe.value = history.pop()
  hint.value = tab.value.id
  play('undo', 'undo')
}

function onPlate(x, y) {
  const rect = plate.value.getBoundingClientRect()
  return { x: (x - rect.left) * 600 / rect.width, y: (y - rect.top) * 480 / rect.height }
}

function grab(e, name) {
  if (!e.isPrimary || e.button !== 0 || pointer) return
  skipClick = false
  pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, name }
  e.currentTarget.setPointerCapture(e.pointerId)
}

function move(e) {
  if (pointer?.id !== e.pointerId) return
  if (!dragging.value && Math.hypot(pointer.x - e.clientX, pointer.y - e.clientY) < 6) return
  dragging.value = { name: pointer.name, x: e.clientX, y: e.clientY }
}

function cancelDrag() {
  if (pointer) skipClick = true
  pointer = dragging.value = null
}

function release(e) {
  if (pointer?.id !== e.pointerId) return
  const { name, x, y } = pointer
  if (e.type !== 'pointerup') return cancelDrag()
  pointer = null
  if (!dragging.value) return
  skipClick = true
  dragging.value = null
  // Small accidental movements still count as a tap. Give larger drops some leeway.
  if (Math.hypot(x - e.clientX, y - e.clientY) < 30) return add(name)
  const p = onPlate(e.clientX, e.clientY)
  if (p.x > -80 && p.x < 680 && p.y > -80 && p.y < 560) add(name, p)
}

function tapPlate(event) {
  if (phase.value !== 'make') return advance()
  const { items } = tab.value
  const previous = items.find(name => book.selected?.(recipe.value, name)) ?? recipe.value.pieces.at(-1)?.name
  const name = items[(items.indexOf(previous) + 1) % items.length]
  add(name, event.detail ? onPlate(event.clientX, event.clientY) : undefined)
}

function serve() {
  busy.value = true
  const to = chef.value.getBoundingClientRect()
  const from = plate.value.getBoundingClientRect()
  const x = from.left + from.width / 2
  const y = from.top + from.height / 2
  flying.value = {
    name: book.biteName(recipe.value, bites.value),
    style: {
      left: x + 'px', top: y + 'px',
      '--dx': to.left + to.width * .5 - x + 'px',
      '--dy': to.top + to.height * .55 - y + 'px',
    },
  }
  bites.value++
  play(shop === 'juice' ? 'sip' : 'eat')
  timer = setTimeout(() => {
    busy.value = false
    flying.value = null
    react('eating')
    if (bites.value === 3) {
      phase.value = 'end'
      hint.value = 'yum'
      celebrate(true)
      play('finish', 'yum', 'again')
    }
  }, 540)
}

function makeSpecial() {
  busy.value = true
  progress.value++
  const finished = progress.value === 3
  if (!finished) hint.value = 'step' + (progress.value + 1)
  play(shop, finished ? null : hint.value)
  timer = setTimeout(() => {
    busy.value = false
    if (finished) {
      phase.value = 'feed'
      hint.value = 'feed'
      react('happy')
      celebrate(true)
      play('finish', 'feed')
    }
  }, finished ? 730 : 340)
}

function advance() {
  if (busy.value) return
  if (phase.value === 'special') return makeSpecial()
  if (phase.value === 'feed') return serve()
  if (phase.value === 'end') {
    recipe.value = book.emptyRecipe()
    history.length = 0
    id = 0
    tab.value = categories[0]
    progress.value = bites.value = 0
    rounds.value++
    phase.value = 'make'
    hint.value = tab.value.id
    react('waving')
    play('replay', hint.value)
    return
  }
  if (!history.length) return pick(categories[0])
  cancelDrag()
  phase.value = 'special'
  hint.value = 'step1'
  celebrate()
  play('replay', hint.value)
}

function talk() {
  if (phase.value === 'feed') return advance()
  react('waving')
  play('bunny', phase.value === 'make' ? 'hello' : hint.value)
}

onBeforeUnmount(() => {
  clearTimeout(reaction)
  clearTimeout(timer)
  clearTimeout(ringTimer)
  sprinkle?.reset()
})
</script>

<template>
  <main class="shop" :class="shop" :data-phase="phase">
    <IngredientArt />
    <Storefront :view />
    <header>
      <GameNavigation>
        <RouterLink class="round" to="/" aria-label="返回首页"><Icon name="home"/></RouterLink>
      </GameNavigation>
      <Sign :shop />
      <div class="game-tools">
        <FullscreenButton class="round" />
        <button class="round" :aria-label="muted ? '开启声音' : '关闭声音'" @click="toggle(hint)">
          <Icon :name="muted ? 'muted' : 'sound'" />
        </button>
      </div>
    </header>
    <button class="hint" :aria-label="(muted ? '提示，' : '听提示，') + line" @click="muted ? react('waving') : play('tab', hint)">
      <Icon :name="muted ? 'muted' : 'sound'"/>
      <span aria-live="polite">{{ line.replace('，', '，\n') }}</span>
    </button>

    <button ref="chef" class="chef" :aria-label="phase === 'feed' ? menu.serve : '和' + menu.friend + '打招呼'" @click="talk">
      <component :is="friend" :motion />
      <span v-if="motion" class="love"><Sweet name="heart"/></span>
    </button>
    <button ref="plate" class="plate" :class="{ hover: dragging }" :aria-label="action ?? '添加配料'" @click="tapPlate">
      <component :is="food" :recipe :phase :progress :bites />
      <span v-if="phase === 'end'" class="reward"><Sweet :name="stamp"/></span>
    </button>
    <template v-if="phase === 'make'">
      <button class="bell" :class="{ ringing }" aria-label="按铃，随机加一种配料" @click="surprise">
        <Bell/>
      </button>
      <div class="tray">
        <div class="tabs" role="group" aria-label="选择配料种类">
          <button v-for="group in categories" :key="group.id" :aria-pressed="tab === group" @click="pick(group)">
            <component :is="piece" :name="group.items[0]"/>{{ group.label }}
          </button>
        </div>
        <div class="shelf">
          <button class="round undo" :disabled="!history.length" aria-label="撤回上一步" @click="undo"><Icon name="undo"/></button>
          <div class="choices" role="group" :aria-label="tab.label">
            <button v-for="name in tab.items" :key="name" :aria-label="labels[name]"
              :class="{ selected: book.selected?.(recipe, name), suggest: name === categories[0].items[0] && !history.length }"
              @pointerdown="grab($event, name)" @pointermove="move" @pointerup="release"
              @pointercancel="release" @lostpointercapture="release"
              @click="!skipClick || !$event.detail ? add(name) : null">
              <component :is="piece" :name/>
            </button>
          </div>
          <button class="round finish" aria-label="做好啦" :class="{ pulse: hint === 'done' }" @click="advance"><Icon name="check"/></button>
        </div>
      </div>
    </template>
    <div v-else class="party">
      <button class="next" @click="advance">
        <Icon :name="phase === 'end' ? 'replay' : phase === 'feed' ? 'eat' : 'check'"/>{{ action }}
      </button>
      <div v-if="phase !== 'end'" class="dots" aria-hidden="true">
        <Sweet v-for="n in 3" :key="n" :name="phase === 'special' ? 'star' : 'heart'"
          :class="{ empty: n > (phase === 'special' ? progress : bites) }"/>
      </div>
    </div>
    <div v-if="dragging" class="dragged" :style="{ left: dragging.x + 'px', top: dragging.y + 'px' }">
      <component :is="piece" :name="dragging.name"/>
    </div>
    <div v-if="flying" class="bite" :style="flying.style"><component :is="piece" :name="flying.name"/></div>
    <canvas ref="canvas" aria-hidden="true"></canvas>
  </main>
</template>

<style scoped src="./shop.css"></style>
