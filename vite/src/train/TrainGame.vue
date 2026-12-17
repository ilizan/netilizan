<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import confetti from 'canvas-confetti'
import { useSound } from '../play/useSound'
import Icon from '../game/GameIcon.vue'
import FullscreenButton from '../FullscreenButton.vue'
import GameNavigation from '../GameNavigation.vue'
import Engine from './Engine.vue'
import ShapeBlock from './ShapeBlock.vue'
import Valley from './Valley.vue'
import { fitBlock, nextBridge, shapes } from './puzzle'

// Only the first bridge needs its shape sounds before the first tap.
const clips = {
  ...import.meta.glob('./voice/{circle,triangle,square}.mp3', { eager: true, query: '?inline', import: 'default' }),
  ...import.meta.glob(['./voice/*.mp3', '!./voice/{circle,triangle,square}.mp3'], { eager: true, query: '?url', import: 'default' }),
}
const { muted, toggle, play } = useSound('train', clips)
const puzzle = ref(nextBridge())
const flying = ref([])
const whistle = ref(0)
const journey = ref('waiting')
const holes = {}
const blocks = {}
const sky = ref(null)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const filled = computed(() => puzzle.value.fitted.length === 3)
const prompt = computed(() => filled.value ? 'go' : puzzle.value.round > 1 ? 'again' : 'start')
const hints = {
  start: '选一块积木，帮小火车搭桥吧！',
  again: '再搭一座小桥吧！',
  go: '火车来啦，出发喽！',
}
const animations = new Set()
let pointer, timer, celebrate

function toot() {
  whistle.value++
  play('whistle', journey.value === 'waiting' ? 'hello' : null)
}

function sparkle(node, big = false) {
  const { left, top, width, height } = node.getBoundingClientRect()
  celebrate ??= confetti.create(sky.value, { resize: true, disableForReducedMotion: true })
  celebrate({
    particleCount: big ? 93 : 16,
    startVelocity: big ? 36 : 15,
    origin: { x: (left + width / 2) / innerWidth, y: (top + height * .45) / innerHeight },
    spread: big ? 112 : 93, ticks: big ? 100 : 40,
    colors: ['#ff5659', '#fdf694', '#ffa42e', '#fff', '#40e8ca', '#cc81ff'],
    shapes: ['star', 'circle'], scalar: big ? 1.4 : .89,
  })
}

function depart() {
  clearTimeout(timer)
  play('win')
  sparkle(holes[puzzle.value.holes[1]], true)
  timer = setTimeout(() => {
    whistle.value++
    play('whistle', 'go')
    journey.value = 'crossing'
    play('ride')
    timer = setTimeout(() => {
      puzzle.value = nextBridge(puzzle.value)
      journey.value = 'arriving'
      play('tap', 'again')
      timer = setTimeout(() => { journey.value = 'waiting' }, 1230)
    }, 3700)
  }, 1150)
}

function unavailable(id) {
  return flying.value.includes(id) || puzzle.value.fitted.includes(id)
}

function fit(id, dx = 0, dy = 0) {
  if (unavailable(id) || pointer?.id === id) return
  const block = blocks[id]
  const target = holes[id]
  const from = block.getBoundingClientRect()
  const to = target.firstElementChild.getBoundingClientRect()
  const x = to.left - from.left + (to.width - from.width) / 2
  const y = to.top - from.top + (to.height - from.height) / 2
  const tile = block.firstElementChild
  tile.style.transform = ''
  const transform = (tx, ty, scale) => `translate(${tx}px,${ty}px) scale(${scale})`
  flying.value.push(id)
  play(null, id)
  const flight = tile.animate([
    { transform: transform(dx, dy, 1) },
    { transform: transform((x + dx) / 2, (y + dy) / 2 - to.width * .48, 1.16) },
    { transform: transform(x, y, to.width / from.width) },
  ], { duration: reduced.matches ? 1 : 430, easing: 'cubic-bezier(.3,.05,.46,1)' })
  animations.add(flight)
  flight.onfinish = () => {
    animations.delete(flight)
    flying.value = flying.value.filter(other => other !== id)
    play('fit', null, puzzle.value.fitted.length)
    puzzle.value = fitBlock(puzzle.value, id)
    if (filled.value) depart()
    else sparkle(target)
  }
}

function grab(event, id) {
  if (unavailable(id) || pointer || event.button !== 0 || !event.isPrimary) return
  event.currentTarget.setPointerCapture(event.pointerId)
  pointer = { id, pointerId: event.pointerId, x: event.clientX, y: event.clientY }
  event.currentTarget.classList.add('held')
  play('pick')
}

function move(event) {
  if (pointer?.pointerId !== event.pointerId) return
  const x = event.clientX - pointer.x
  const y = event.clientY - pointer.y
  event.currentTarget.firstElementChild.style.transform = `translate(${x}px,${y}px) scale(1.09)`
}

function release(event) {
  if (pointer?.pointerId !== event.pointerId) return
  const { id, x, y } = pointer
  pointer = null
  event.currentTarget.classList.remove('held')
  event.currentTarget.firstElementChild.style.transform = ''
  if (event.type === 'pointerup') fit(id, event.clientX - x, event.clientY - y)
}

onBeforeUnmount(() => {
  clearTimeout(timer)
  for (const animation of animations) animation.cancel()
  celebrate?.reset()
})
</script>

<template>
  <main class="railway" :data-round="puzzle.round" :data-journey="journey">
    <Valley @play="play"/>
    <header>
      <GameNavigation>
        <RouterLink to="/" aria-label="返回首页"><Icon name="home"/></RouterLink>
      </GameNavigation>
      <h1><img src="./art/title.svg" alt="拼拼小火车" /></h1>
      <div class="game-tools">
        <FullscreenButton />
        <button :aria-label="muted ? '开启声音' : '关闭声音'" @click="toggle(prompt)">
          <Icon :name="muted ? 'muted' : 'sound'"/>
        </button>
      </div>
    </header>
    <button class="hint" aria-label="听提示" :disabled="muted" @click="play('tap', prompt)">
      <Icon :name="muted ? 'muted' : 'sound'"/><span aria-live="polite">{{ hints[prompt] }}</span>
    </button>
    <div class="span" aria-label="积木桥">
      <button v-for="id in puzzle.holes" :key="puzzle.round+id" class="hole timber"
        :ref="el => holes[id] = el" :aria-label="shapes[id].name + '缺口'"
        :disabled="unavailable(id)" @pointerup="$event.pointerType === 'touch' && fit(id)" @click="fit(id)">
        <ShapeBlock :type="id" hole />
        <ShapeBlock v-if="puzzle.fitted.includes(id)" :type="id" class="fitted"/>
      </button>
    </div>
    <div class="track"></div>
    <Engine class="train" :class="journey" :running="journey !== 'waiting'" :whistle @whistle="toot" />
    <div class="tray timber" :class="{ away:filled }" role="group" aria-label="选择积木">
      <button v-for="id in puzzle.blocks" :key="id" :ref="el => blocks[id] = el" class="block"
        :class="{ flying:flying.includes(id) }" :aria-label="shapes[id].name"
        :disabled="unavailable(id)" @pointerdown="grab($event,id)"
        @pointermove="move" @pointerup="release" @pointercancel="release" @lostpointercapture="release"
        @click="fit(id)">
        <span v-if="!puzzle.fitted.includes(id)" class="tile"><ShapeBlock :type="id" /></span>
      </button>
    </div>
    <canvas ref="sky" aria-hidden="true"></canvas>
  </main>
</template>

<style scoped>
.railway {
  --u:min(1vw,1.57dvh);
  --rail:45%;
  --bay:calc(14.4 * var(--u));
  --engine:calc(27 * var(--u));
  --tray:calc(57 * var(--u));
  --button:clamp(45px,calc(5.5 * var(--u)),83px);
  width:100%; height:100dvh; overflow:hidden;
  position:relative; isolation:isolate;
  font-family:'Microsoft YaHei', 'PingFang SC', sans-serif; color:#733817;
  -webkit-tap-highlight-color:transparent;
  user-select:none; -webkit-user-select:none;
}
:where(.railway) :deep(svg), img { display:block; width:100%; pointer-events:none; -webkit-user-drag:none; }
.railway :deep(button), a { padding:0; touch-action:manipulation; }
.railway :deep(:focus-visible) { outline:4px solid white; outline-offset:4px; }
header {
  position:absolute; top:max(2.8%,env(safe-area-inset-top));
  inset-inline:max(2.5%,env(safe-area-inset-left)) max(2.5%,env(safe-area-inset-right));
  display:flex; justify-content:space-between; align-items:flex-start;
}
header h1 {
  width:calc(33 * var(--u)); position:absolute; left:50%; transform:translateX(-50%);
  top:-1dvh; margin:0; filter:drop-shadow(0 .6dvh .15dvh #16649035);
}
header button, header a {
  display:grid; place-items:center; width:var(--button); aspect-ratio:1;
  border-radius:50%; border:calc(.24 * var(--u)) solid #b66632;
  box-shadow:inset 0 3px white, inset 0 -.5dvh #ffd484, 0 .6dvh #964c27, 0 1dvh #3072a42f;
  background:linear-gradient(#fffef6,#ffeaad);
}
header button { color:#1c93ab; }
header :deep(svg) { width:62%; }
.railway .hint {
  position:absolute; top:16%; left:50%; transform:translateX(-50%); white-space:nowrap;
  display:flex; align-items:center; gap:.4em;
  border-radius:3em; padding:.45em .98em;
  background:#fffced; border:.15em solid #e8a654; box-shadow:0 .21em #ae77423b;
  font-size:clamp(13px,1.56 * var(--u),30px); font-weight:800;
}
.railway .hint :deep(svg) { width:1.24em; color:#12a2aa; }
.track {
  position:absolute; left:0; top:var(--rail); width:100%; height:calc(1.86 * var(--u));
  border-top:calc(.36 * var(--u)) solid #35475b;
  background:repeating-linear-gradient(90deg,#8e401d 0 .27em,#ee993e .28em 3em,#9d4e23 3em 3.35em,#37485d 3.35em 3.88em);
  box-shadow:0 .4dvh #7e341b, 0 .9dvh #914a2866;
  font-size:var(--u);
}
.track::before {
  position:absolute; content:""; width:100%; bottom:68%; height:calc(.92 * var(--u));
  background:linear-gradient(#b9dbe2,#8695ac 40%,#41546d 60%);
  border-block:calc(.22 * var(--u)) solid #27394b;
}
.train {
  position:absolute; width:var(--engine); bottom:calc(100% - var(--rail) + var(--u)*.2);
  right:calc(50% + 1.48 * var(--bay)); filter:drop-shadow(0 .24vw 0 #61360b48);
}
.train.crossing { animation:cross 3.66s cubic-bezier(.47,.04,.57,.99) forwards; }
.train.arriving { animation:arrive 1.2s ease-out; }
.timber {
  background:
    repeating-radial-gradient(ellipse 61% 13% at 12% 60%,transparent 0 23%, #be60201e 26% 30%,transparent 32% 61%),
    linear-gradient(#ffe5a1,#ffcb75 57%,#f29d46);
}
.span {
  position:absolute; top:calc(var(--rail) + 1.5 * var(--u)); left:50%; transform:translateX(-50%);
  display:flex; width:calc(var(--bay) * 3);
  border-bottom:calc(.54 * var(--u)) solid #91502b;
  box-shadow:0 .55dvh #ffce71, 0 .98dvh #aa5427, 0 1.4dvh #8e472a55;
}
.hole {
  position:relative; width:var(--bay); height:calc(var(--bay) * .94);
  border:calc(.24 * var(--u)) solid #af602c;
  border-radius:calc(.76 * var(--u));
  box-shadow:inset .28vw .38vw #fff0b9,inset -.22vw -.45vw #da8136;
}
.hole :deep(svg) { width:87%; margin:auto; }
.hole .fitted { position:absolute; inset:0; margin:auto; animation:pop .4s; }
.hole::before, .hole::after {
  content:""; position:absolute; top:7%; width:6%; aspect-ratio:1; border-radius:50%;
  background:#bb6d30; box-shadow:0 .16vw #ffefb2; left:6%;
}
.hole::after { right:6%; left:auto; }
.tray {
  position:absolute; width:var(--tray); bottom:max(3.4%,env(safe-area-inset-bottom)); left:50%;
  display:flex; align-items:center; justify-content:space-evenly;
  transform:translateX(-50%); transition:transform .45s ease;
  border-radius:calc(var(--tray) * .1); padding:calc(var(--tray) * .018) 0;
  border:calc(var(--tray) * .006) solid #b3672f;
  box-shadow:inset 0 .5dvh #fff9cc, inset 0 -.64dvh #ffbd62,0 .85dvh #924320,0 1.5dvh .3dvh #15576855;
}
.tray.away { transform:translate(-50%,calc(110% + 10dvh)); }
.railway .block {
  width:25%; aspect-ratio:1; position:relative; border-radius:50%; touch-action:none;
  box-shadow:inset 0 .48dvh .24dvh #98552887,0 .36dvh #fff0ac;
  background:radial-gradient(#ffeeb6,#f3b76c 76%);
  cursor:grab;
}
.block.flying,.block.held { z-index:3; }
.block.held { cursor:grabbing; }
button:disabled { cursor:default; }
.tile { display:block; width:100%; filter:drop-shadow(0 .5dvh .11dvh #9e46163d); }
canvas { pointer-events:none; position:absolute; inset:0; width:100%; height:100%; }
@media (hover:hover) {
  header button:hover, header a:hover, .block:enabled:hover .tile :deep(svg) { transform:scale(1.05); }
}
@keyframes cross { to { transform:translateX(calc(50vw + 1.48 * var(--bay) + var(--engine) * 1.8)); } }
@keyframes arrive { from { transform:translateX(-58vw); } }
@keyframes pop { 35% { transform:scale(1.09); } 72% { transform:scale(.94); } }
@media (min-aspect-ratio: 10/7) {
  .railway { --rail:42.5%; --bay:calc(13.8 * var(--u)); --tray:calc(54 * var(--u)); }
}
@media (max-aspect-ratio: 5/4) {
  .railway { --bay:16vw; --engine:28vw; --tray:63vw; --button:clamp(46px,7vw,80px); }
  .train { right:auto; left:1%; }
  header h1 { width:39vw; }
  .railway .hint { font-size:2vw; }
  @keyframes cross { to { transform:translateX(129vw); } }
}
@media (max-aspect-ratio: 1/1) {
  .railway { --rail:44%; --bay:19vw; --engine:33vw; --tray:74vw; }
  header h1 { width:50vw; }
  .railway .hint { font-size:2.5vw; }
  .tray { bottom:5%; }
}
@media (max-aspect-ratio: 4/5) {
  .railway { --rail:42%; --bay:21vw; --engine:36vw; --tray:83vw; --button:clamp(44px,9vw,76px); }
  header h1 { width:57vw; top:-.2dvh; }
  .railway .hint { top:15%; font-size:3.2vw; }
  .tray { bottom:5%; }
}
@media (max-aspect-ratio: 3/5) {
  .railway { --rail:42%; --bay:25vw; --engine:44vw; --tray:94vw; }
  header h1 { width:60vw; top:0; }
  .railway .hint { top:12%; font-size:4vw; }
  .tray { bottom:7%; padding:1.7vw 0; }
  .railway .block { width:29%; }
  .track { height:3vw; }
  .span { top:calc(var(--rail) + 2.6vw); }
  .train { bottom:calc(100% - var(--rail) - .7vw); }
}
@media (max-height: 525px) and (orientation:landscape) {
  .railway .hint { padding:.19em .68em; font-size:max(12px,3.15dvh); }
}
@media (max-aspect-ratio: 4/5), (max-width: 540px) {
  header h1 { position:relative; left:auto; transform:none; min-width:0; margin-inline:8px; }
  .game-tools { flex:none; }
}
@media (prefers-reduced-motion:reduce) {
  .railway :deep(*) { animation:none !important; transition:none !important; }
  .train.crossing { transform:translateX(50vw); }
}
</style>
