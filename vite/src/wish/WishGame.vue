<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import FullscreenButton from '../FullscreenButton.vue'
import GameNavigation from '../GameNavigation.vue'
import Icon from '../game/GameIcon.vue'
import WishIcon from './WishIcon.vue'
import Marquee from './Marquee.vue'
import StarFriend from './StarFriend.vue'
import Studio from './Studio.vue'
import { colours, drawing, shapes, showCues, showLength, starsNeeded } from './shapes'
import { postcard, portrait, saveCard, photoColour } from './painting'
import { createSky } from './sky'
import { createWishSound } from './sound'

const canvas = ref(null)
const background = ref(null)
const studio = ref(null)
const card = ref(null)
const album = shallowRef([])
const recipient = ref('')
const blessing = ref('')
const greeting = computed(() => (recipient.value.trim() ? recipient.value.trim() + '，' : '') + '生日快乐！')
const message = computed(() => blessing.value.trim() || '愿你每天都闪闪发光！')
const drawings = shallowRef([])
const phase = ref('draw')
const charge = ref(0)
const snapshot = shallowRef(null)
const previewing = ref(false)
const motion = ref('')
const muted = ref(false)
const editing = ref(false)
const error = ref('')
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
const clips = import.meta.glob('./voice/*.mp3', { eager:true, query:'?url', import:'default' })
const voice = new Audio()
const sound = createWishSound(report)
const hints = {
  start: '在夜空画一画，松手放烟花！',
  more: '再画一朵，点亮五颗星吧！',
  last: '只差一颗星啦！',
  wish: '按住大星星，许个愿吧！',
  birthday: '生日快乐！愿你的梦想都能实现！',
  card: '你的星愿贺卡做好啦！',
}
const hint = computed(() => {
  if (phase.value === 'show') return 'birthday'
  if (phase.value !== 'draw') return phase.value
  if (drawings.value.length === starsNeeded) return 'wish'
  if (drawings.value.length === starsNeeded-1) return 'last'
  return drawings.value.length ? 'more' : 'start'
})

let sky, frame, last, pointer, hold, toast
let time = 0, born = 0, cue = 0, wishAt = 0, photoUntil = 0, reactionUntil = 0
let stroke = [], started = false, lastNote = 0
let wasHidden = false

function report(text) {
  if (editing.value) return studio.value?.report(text)
  error.value = text
  clearTimeout(toast)
  toast = setTimeout(() => { error.value = '' }, 3500)
}

function activate() {
  started = true
  sound.start()
}

function say(key) {
  if (muted.value || document.hidden || editing.value) return
  voice.pause()
  voice.src = clips['./voice/' + key + '.mp3']
  voice.play().catch(() => {})
}

function wave() {
  activate()
  react('waving')
  say(hint.value)
}

function setMute(value) {
  muted.value = value
  sound.mute(value)
  if (value) voice.pause()
  else activate()
}

function react(value) {
  motion.value = value
  reactionUntil = time + 1.14
}

function edit(tab) {
  activate()
  voice.pause()
  cancelStroke()
  hold = null
  studio.value.open(tab)
}

function reveal(index, x, y) {
  if (!album.value.length) return
  const photo = album.value[index % album.value.length]
  snapshot.value = { photo, index, x, y, key: time }
  photoUntil = time + 2.3
  sound.effect('photo')
}

function photoFirework(index) {
  activate()
  snapshot.value = null
  previewing.value = true
  photoUntil = time + 3
  const colour = photoColour(album.value[index], index % colours.length)
  sky.launch({ path:shapes[0], colour, x:.5, y:.44, radius:.21 }, () => {
    reveal(index,.5,.445)
  })
  sound.effect('launch', index)
}

function light(d, index) {
  sound.effect('launch', index)
  sky.launch(d, () => {
    sound.effect('burst', index)
    react('happy')
    // Keep the photograph beside the child's outline on wide screens.
    const x = d.x > .5 ? .25 : .75
    reveal(index, x, .39)
  })
}

function collect(points) {
  const count = drawings.value.length
  if (phase.value !== 'draw' || count >= starsNeeded) return
  const d = drawing(points, canvas.value.clientWidth, canvas.value.clientHeight, count)
  if (album.value.length) {
    d.colour = photoColour(album.value[count % album.value.length], d.colour)
  }
  drawings.value = [...drawings.value, d]
  light(d, count)
  if (count + 1 === starsNeeded) wishAt = time + 1.85
  else if (count === 0 || count === starsNeeded-2) say(hint.value)
}

function point(event) {
  const rect = canvas.value.getBoundingClientRect()
  return [event.clientX - rect.left, event.clientY - rect.top]
}

function begin(event) {
  if (!event.isPrimary || event.button !== 0 || pointer != null) return
  activate()
  if (phase.value === 'show') {
    const [x,y] = point(event)
    sky.launch({ colour:cue%5, x:x/canvas.value.clientWidth, y:y/canvas.value.clientHeight, radius:.105 })
    sound.effect('draw',cue)
    return
  }
  if (phase.value !== 'draw' || drawings.value.length >= starsNeeded) return
  pointer = event.pointerId
  event.currentTarget.setPointerCapture(pointer)
  stroke = [point(event)]
  lastNote = time
  sound.effect('draw',drawings.value.length)
}

function move(event) {
  if (event.pointerId !== pointer) return
  const [x,y] = point(event), [u,v] = stroke.at(-1)
  if (Math.hypot(x-u, y-v) < 2) return
  if (stroke.length >= 1024) stroke = stroke.filter((_,i) => i%2 === 0)
  stroke.push([x,y])
  if (time-lastNote > .13) {
    lastNote = time
    sound.effect('draw', Math.round(8*(1-y/canvas.value.clientHeight)))
  }
}

function cancelStroke() {
  stroke = []
  pointer = null
}

function release(event) {
  if (event.pointerId !== pointer) return
  if (event.type === 'pointerup') {
    move(event)
    collect(stroke)
  }
  cancelStroke()
}

function replay(index) {
  activate()
  const d = drawings.value[index]
  if (d) light(d,index)
}

function startHold(event) {
  if (!event.isPrimary || event.button !== 0 || hold != null) return
  activate()
  event.currentTarget.setPointerCapture(event.pointerId)
  hold = event.pointerId
  sound.effect('draw', 5)
}

function addCharge() {
  if (phase.value !== 'wish') return
  activate()
  charge.value = Math.min(1,charge.value + .34)
  sound.effect('draw', 5 + Math.round(3*charge.value))
  if (charge.value >= 1) show()
}

function endHold(event) {
  if (event.pointerId !== hold) return
  hold = null
  if (event.type === 'pointerup') addCharge()
}

function show() {
  activate()
  voice.pause()
  hold = null
  sky.clear()
  phase.value = 'show'
  previewing.value = false
  snapshot.value = null
  born = time
  cue = 0
  sound.effect('finale')
}

function paintCard() {
  if (card.value) postcard(card.value, background.value, drawings.value, album.value, greeting.value, message.value)
}
watch([album, greeting, message], paintCard, { flush:'post' })

function finish() {
  sky.clear()
  previewing.value = false
  snapshot.value = null
  phase.value = 'card'
  sound.effect('photo')
  say('card')
  nextTick(paintCard)
}

function restart() {
  sky.clear()
  previewing.value = false
  drawings.value = []
  phase.value = 'draw'
  wishAt = charge.value = 0
  snapshot.value = null
  react('waving')
  say('start')
}

function dismissCard(event) {
  if (phase.value !== 'card' || previewing.value || editing.value) return
  if (!event.target.closest('button, a, dialog')) restart()
}

function concert() {
  const elapsed = time - born
  if (elapsed >= showLength) return finish()
  if (cue >= showCues.length || elapsed < showCues[cue][0]) return
  const [,x,y] = showCues[cue]
  const i = cue++
  const d = drawings.value[i]
  const narrow = canvas.value.clientWidth < canvas.value.clientHeight
  const pos = narrow ? (x-.5)*.72+.5 : x
  sound.effect('launch', i)
  sky.launch({ ...d, x:pos, y, radius:.19 }, () => {
    sound.effect('burst', i)
    reveal(i, 1-pos, i === 4 ? .4 : .43)
  })
  if (i === 4) {
    say('birthday')
    sound.effect('finale')
    for (let k = 0; k < starsNeeded; k++) {
      sky.launch({ ...drawings.value[k], x:.13+.185*k, y:.58-.15*sinArc(k), radius:.09 }, null, .93+k*.165)
    }
  }
}

function sinArc(i) {
  return Math.sin(i * Math.PI / 4)
}

function tick(now) {
  frame = requestAnimationFrame(tick)
  const delta = (now - last)/1000
  if (delta < (quiet ? .049 : 1/62)) return
  last = now
  time += Math.min(delta,.12)
  if (reactionUntil < time) motion.value = ''
  if (time >= photoUntil) {
    snapshot.value = null
    previewing.value = false
  }
  if (wishAt && time >= wishAt) {
    wishAt = 0
    phase.value = 'wish'
    previewing.value = false
    snapshot.value = null
    say('wish')
  }
  if (hold != null) {
    charge.value = Math.min(1,charge.value + Math.min(delta,.12)/1.15)
    if (charge.value >= 1) show()
  }
  const playing = phase.value === 'show'
  if (playing) concert()
  const guide = !drawings.value.length && !stroke.length && !previewing.value
  sky.render(time, quiet ? 0 : sound.level(), stroke, guide, playing)
}

function playback() {
  cancelAnimationFrame(frame)
  if (document.hidden || wasHidden || editing.value) {
    cancelStroke()
    hold = null
    if (!editing.value || wasHidden || document.hidden) {
      voice.pause()
      sound.pause()
    }
    return
  }
  if (started) sound.start()
  last = performance.now()
  frame = requestAnimationFrame(tick)
}
function hide() { wasHidden = true; playback() }
function resume() { wasHidden = false; playback() }

watch(editing, playback)
onMounted(() => {
  sky = createSky(canvas.value,background.value,quiet)
  document.addEventListener('visibilitychange', playback)
  window.addEventListener('pagehide', hide)
  window.addEventListener('pageshow', resume)
  playback()
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  clearTimeout(toast)
  document.removeEventListener('visibilitychange',playback)
  window.removeEventListener('pagehide',hide)
  window.removeEventListener('pageshow',resume)
  sky.destroy()
  sound.destroy()
  voice.pause()
  voice.removeAttribute('src')
})
</script>

<template>
  <main class="wishes" :data-phase="phase" :class="{ previewing }" data-clarity-mask="true" @click="dismissCard">
    <img ref="background" src="./art/kingdom.svg" class="kingdom" alt="" @load="paintCard"/>
    <canvas ref="canvas" class="sky" aria-label="在夜空画线，松手放烟花。也可以直接点一下。" role="button"
      :tabindex="phase==='draw' ? 0 : -1"
      @pointerdown="begin" @pointermove="move" @pointerup="release" @pointercancel="release" @lostpointercapture="release"
      @keydown.enter.prevent="activate();collect([])" @keydown.space.prevent="activate();collect([])"
      @click="!$event.detail && $event.pointerType == null && (activate(), collect([]))"></canvas>
    <header>
      <GameNavigation dark>
        <RouterLink class="round" to="/" aria-label="返回首页"><WishIcon name="back"/></RouterLink>
      </GameNavigation>
      <div class="game-tools">
        <FullscreenButton class="round" @error="report"/>
        <button class="round" :aria-label="muted?'开启声音':'关闭声音'" @click="setMute(!muted)">
          <Icon :name="muted?'muted':'sound'"/>
        </button>
      </div>
    </header>

    <div class="title">
      <h1><Marquee/></h1>
      <div v-if="phase==='draw'" class="stars" role="group" :aria-label="'已点亮 ' + drawings.length + ' 颗星'">
        <button v-for="i in starsNeeded" :key="i" :disabled="!drawings[i-1]" :aria-label="'重放第 '+i+' 朵烟花'"
          :style="{ '--lit': colours[i-1][0] }" @click="replay(i-1)">
          <WishIcon name="star"/>
        </button>
      </div>
      <strong v-else-if="phase==='show'" class="greeting">{{ greeting }}</strong>
    </div>

    <button v-if="phase==='wish'" class="wish-button" aria-label="按住大星星，或点三下许愿"
      :style="{ '--fill': (charge * 360)+'deg' }" @pointerdown="startHold" @pointerup="endHold"
      @pointercancel="endHold" @lostpointercapture="endHold" @click="!$event.detail && addCharge()">
      <StarFriend motion="wish"/>
    </button>
    <button v-if="snapshot && (previewing || phase==='draw' || phase==='show')" :key="snapshot.key" class="memory"
      :style="{ left: snapshot.x*100+'%', top: snapshot.y*100+'%' }"
      aria-label="点亮下一张照片" @click="photoFirework((snapshot.index+1)%album.length)">
      <canvas :ref="el=>el && portrait(el,snapshot?.photo)" width="416" height="416"></canvas>
      <WishIcon name="star"/>
    </button>
    <template v-if="phase==='card'">
      <canvas class="card" ref="card" width="1440" height="1080" :aria-label="greeting + message"></canvas>
      <div class="actions">
        <button @click="show"><WishIcon name="play"/>重看</button>
        <button class="save" @click="saveCard(card)"><WishIcon name="save"/>保存贺卡</button>
        <button @click="restart"><WishIcon name="again"/>再玩</button>
      </div>
    </template>

    <footer>
      <button class="custom album" aria-label="照片与祝福" @click="edit('photos')">
        <WishIcon name="photos"/><span>照片祝福</span>
        <small v-if="album.length">{{ album.length }}</small>
      </button>
      <button v-if="phase==='draw' || phase==='wish'" class="helper" :aria-label="'听提示，'+hints[hint]" @click="wave">
        <StarFriend v-if="phase==='draw'" :motion/>
        <span><Icon :name="muted?'muted':'sound'"/><b aria-live="polite">{{ hints[hint].replace('，','，\n') }}</b></span>
      </button>
      <button v-else-if="phase==='show'" class="skip" @click="finish">看贺卡<WishIcon name="skip"/></button>
      <button class="custom music" aria-label="选择音乐" @click="edit('music')">
        <WishIcon name="music"/><span>选音乐</span>
      </button>
    </footer>
    <Studio ref="studio" v-model:photos="album" v-model:recipient="recipient" v-model:blessing="blessing" :sound
      @pause="editing=true" @resume="editing=false; snapshot=null"
      @enable-sound="setMute(false)" @preview="photoFirework"/>
    <span v-if="error" class="toast" role="alert">{{ error }}</span>
  </main>
</template>

<style scoped src="./wish.css"></style>
