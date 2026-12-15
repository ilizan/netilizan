<script setup>
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import confetti from 'canvas-confetti'
import { createWinterSnow } from './winterSnow'
import { createMusicBox, makeWindowSong, windowScore } from './musicBox'
import { createWindowLights } from './windowLights'
import AuroraSky from './AuroraSky.vue'
import SnowGlobe from './SnowGlobe.vue'
import ValleyStars from './ValleyStars.vue'
import WinterIcon from './WinterIcon.vue'
import SleighFlight from './SleighFlight.vue'
import MemoryTree from './MemoryTree.vue'
import AdventVillage from './AdventVillage.vue'
import village from './art/village.webp'
import tree from './art/tree.webp'
import letter from './art/letter.webp'
import gift from './art/gift.webp'

const WinterRide = defineAsyncComponent(() => import('./WinterRide.vue'))
// Keep the original IDs so previously collected stars still belong to the same places.
const scenes = [
  {
    id: 1,
    title: '星光相册',
    image: tree,
    view: MemoryTree,
  },
  {
    id: 0,
    title: '倒数小镇',
    image: village,
    view: AdventVillage,
  },
]
const destinations = [
  {
    id: 2,
    title: '北极邮局',
    hint: '写一封圣诞信',
    image: letter,
    view: defineAsyncComponent(() => import('./NorthPost.vue')),
  },
  {
    id: 3,
    title: '惊喜礼盒',
    hint: '拆一份好运',
    image: gift,
    view: defineAsyncComponent(() => import('./SurpriseGift.vue')),
  },
]
const stages = [...scenes, ...destinations]
const [postOffice] = destinations
const scenePanels = []
const wishes = [
  '愿每一次晚归，都有一盏为你亮起的灯。',
  '愿你喜欢的人，刚好也在想你。',
  '愿明天醒来，窗外是新雪，邮箱里是好消息。',
  '愿你一直相信，平凡的日子里也有魔法。',
  '愿你今年写下的小小心愿，明年都开花。',
  '愿你有热乎乎的晚餐，也有说不完的话。',
  '愿远方的思念，赶上下一班回家的列车。',
  '愿你被偏爱，也记得好好偏爱自己。',
]
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
const reduced = ref(preference.matches)
const page = ref()
const modal = ref()
const globe = ref()
const snowCanvas = ref()
const lightsCanvas = ref()
const fxCanvas = ref()
const weather = ref(reduced.value ? 0 : 1)
const lights = ref(true)
const decorations = ref(true)
const music = ref(false)
const fullscreen = ref(!!document.fullscreenElement)
const activeIndex = ref(-1)
const current = computed(() => stages[activeIndex.value])
const previousStop = computed(() => stages[activeIndex.value - 1])
const nextStop = computed(() => stages[(activeIndex.value + 1) % stages.length])
const touring = ref(false)
const exploring = computed(() => touring.value || !!current.value)
const welcome = '小镇有 24 扇窗，藏着一首圣诞歌。'
const message = ref(welcome)
const litCount = ref(0)
const concert = shallowRef(null)
const beat = ref(0)
const performing = computed(() => !!concert.value)
const auroraEnergy = computed(() =>
  concert.value
    ? 0.25 + 0.75 * (beat.value / concert.value.score.length)
    : Math.sqrt(litCount.value / windowScore.length),
)
const sleigh = ref(true)
const collection = ref([])
const starKey = 'christmas-adventure.stars.' + new Date().getFullYear()
let snow, glitter, musicBox, stormTimer, toastTimer
let treeView, windowLights, concertFrame, resumeMusic
let lastWish = -1
let celebrate = false
const toast = ref('')

function setTreeView(instance) {
  treeView = instance
}

function ring(event) {
  const target = event.currentTarget
  if (!reduced.value)
    target.animate(
      [-2, 38, -25, 15, -8, 2, 0].map((deg) => ({ transform: 'rotate(' + deg + 'deg)' })),
      { duration: 1300, easing: 'ease-out' },
    )
  sparkle()
  burst(target, 15)
}

function notify(text) {
  toast.value = text
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 3100)
}

function sparkle() {
  if (music.value) musicBox?.sparkle()
}

function burst(target, count = 36) {
  if (!glitter || reduced.value) return
  const base = page.value.getBoundingClientRect()
  const r = target.getBoundingClientRect()
  glitter({
    particleCount: count,
    shapes: ['star', 'circle'],
    colors: ['#ffcb66', '#fff6d0', '#ff9970', '#ecf7ff'],
    startVelocity: count > 50 ? 47 : 25,
    gravity: 0.65,
    scalar: count > 50 ? 1.1 : 0.76,
    ticks: 110,
    origin: {
      x: (r.left + r.width / 2 - base.left) / base.width,
      y: (r.top + r.height * 0.45 - base.top) / base.height,
    },
    spread: 105,
  })
}

function shake() {
  globe.value.shake()
  const index = (lastWish + 1 + Math.floor(Math.random() * (wishes.length - 1))) % wishes.length
  lastWish = index
  message.value = wishes[index]
  if (weather.value) snow?.burstAt(globe.value.$el)
  sparkle()
  burst(globe.value.$el)
}

async function lightWindow(count, day, previousCount) {
  litCount.value = count
  if (day == null) return
  stopConcert()
  if (day === 'reset') {
    windowLights?.clear()
    message.value = welcome
    return
  }
  const finale = count === windowScore.length && previousCount < count
  if (finale) message.value = '最后一扇窗亮了，整片极光都送给你。'
  if (day === 'all') sparkle()
  else if (music.value) musicBox?.windowNote(day)
  // A new letter or stopping the song can change the layout of the houses.
  await nextTick()
  if (reduced.value || exploring.value || performing.value || document.hidden) return
  if (day === 'all') {
    const wave = [1, 7, 13, 19, 6, 12, 18, 24]
    wave.forEach((n, i) => windowLights?.send(n, i === wave.length - 1, i * 85))
  } else {
    windowLights?.send(day, finale)
  }
}

function stopConcert() {
  if (!performing.value) return
  cancelAnimationFrame(concertFrame)
  windowLights?.clear()
  concert.value = null
  beat.value = 0
  musicBox?.pause()
  musicBox?.mute(false)
  // A mute during the concert also silences the background track at the end.
  music.value = resumeMusic && music.value
  if (music.value && !document.hidden) playBackground()
}

async function toggleConcert(days) {
  if (performing.value) return stopConcert()
  const score = days?.length ? makeWindowSong(days) : windowScore
  const song = { score, title: score === windowScore ? '铃儿响叮当' : '我的旋律' }
  resumeMusic = music.value
  concert.value = song
  music.value = true
  windowLights?.clear()
  const panel = page.value.querySelector('.village')
  const scroll = panel.getBoundingClientRect().bottom > window.innerHeight
  if (scroll) {
    panel.scrollIntoView({ block: 'end', behavior: reduced.value ? 'instant' : 'smooth' })
  }
  const leadIn = scroll && !reduced.value ? 0.6 : 0.18
  let clock
  try {
    musicBox ??= createMusicBox()
    clock = await musicBox.concert(score, leadIn)
  } catch {
    if (song !== concert.value) return
    musicBox?.dispose()
    musicBox = null
    resumeMusic = false
    music.value = false
    notify('声音暂不可用，先看窗灯演奏吧。')
    const start = performance.now()
    clock = () => (performance.now() - start) / 1000 - leadIn
  }
  if (song !== concert.value) return
  // Follow the audio clock so slower rendering never puts the lights behind the music.
  function playBeat() {
    const time = clock()
    const last = beat.value
    while (score[beat.value]?.time <= time) beat.value++
    if (beat.value !== last && !reduced.value) {
      windowLights?.send(score[beat.value - 1].day, beat.value === score.length)
    }
    if (time >= score.at(-1).time + 3.4) {
      stopConcert()
      message.value =
        score === windowScore
          ? '晚安，愿窗外的雪落进你的好梦里。'
          : '这首歌里的每个音，都是你点亮的。'
      return
    }
    concertFrame = requestAnimationFrame(playBeat)
  }
  playBeat()
}

async function visit(place) {
  stopConcert()
  windowLights?.clear()
  const scene = place && scenePanels[place.id]
  if (scene) {
    modal.value.close()
    scene.focus({ preventScroll: true })
    scene.scrollIntoView({ block: 'nearest', behavior: reduced.value ? 'instant' : 'smooth' })
    return
  }
  touring.value = !place
  activeIndex.value = stages.indexOf(place)
  await nextTick()
  if (!modal.value) return
  if (!modal.value.open) modal.value.showModal()
  else modal.value.querySelector('.stop').focus({ preventScroll: true })
}
function collect({ id, view }) {
  if (collection.value.includes(id)) return
  collection.value.push(id)
  celebrate = collection.value.length === stages.length
  if (celebrate && scenePanels[id]) celebrateCollection(scenePanels[id])
  else if (view !== AdventVillage) sparkle()
  try {
    localStorage.setItem(starKey, JSON.stringify(collection.value))
  } catch {
    /* Private browsing still allows this visit's collection. */
  }
}
function celebrateCollection(target) {
  celebrate = false
  message.value = '四颗星星都亮了！愿你的每个冬天都闪闪发光。'
  globe.value.shake()
  burst(target, 150)
  sparkle()
}
function exit() {
  touring.value = false
  activeIndex.value = -1
  if (celebrate) celebrateCollection(globe.value.$el)
}

function changeWeather(level) {
  clearInterval(stormTimer)
  weather.value = level
  if (!level) snow?.reset()
  if (level === 2) {
    snow?.snowburst()
    stormTimer = setInterval(() => {
      if (!exploring.value && !document.hidden) snow?.snowburst()
    }, 3900)
  }
}
function playback() {
  snow?.setPaused(!weather.value || exploring.value)
}
function adjustMotion() {
  reduced.value = preference.matches
  if (reduced.value) {
    changeWeather(0)
    windowLights?.clear()
  }
}
function sweep() {
  snow?.clear()
  notify('积雪扫干净了，划过按钮也能扫雪。')
}
async function playBackground() {
  try {
    musicBox ??= createMusicBox()
    await musicBox.play()
  } catch {
    if (!page.value || performing.value || !music.value) return
    music.value = false
    notify('暂时无法播放音乐，请检查浏览器声音设置。')
  }
}
function toggleMusic() {
  if (performing.value && !musicBox) return notify('声音暂不可用，先看窗灯演奏吧。')
  music.value = !music.value
  if (performing.value) {
    musicBox.mute(!music.value)
    return
  }
  if (music.value) playBackground()
  else musicBox?.pause()
}
function toggleSoundOnTabChange() {
  if (document.hidden) {
    stopConcert()
    windowLights?.clear()
  }
  if (!music.value) return
  if (document.hidden) musicBox?.pause()
  else playBackground()
}
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    notify('当前浏览器无法进入全屏。')
  }
}
function syncFullscreen() {
  fullscreen.value = !!document.fullscreenElement
}
const canExpand = document.fullscreenEnabled
watch([weather, exploring], playback)
onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(starKey))
    if (Array.isArray(saved))
      collection.value = stages.map((place) => place.id).filter((id) => saved.includes(id))
  } catch {
    /* Ignore stale local data. */
  }
  snow = createWinterSnow(snowCanvas.value, page.value, !weather.value)
  windowLights = createWindowLights(lightsCanvas.value, (colour) => treeView?.pulse(colour))
  glitter = confetti.create(fxCanvas.value, { resize: true, disableForReducedMotion: true })
  preference.addEventListener('change', adjustMotion)
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('visibilitychange', toggleSoundOnTabChange)
})
onBeforeUnmount(() => {
  concert.value = null
  cancelAnimationFrame(concertFrame)
  windowLights?.clear()
  snow?.dispose()
  musicBox?.dispose()
  glitter?.reset()
  clearInterval(stormTimer)
  clearTimeout(toastTimer)
  preference.removeEventListener('change', adjustMotion)
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('visibilitychange', toggleSoundOnTabChange)
})
</script>

<template>
  <main class="christmas-page">
    <article
      ref="page"
      class="adventure"
      :class="{ storm: weather === 2, twilight: !lights, exploring, performing }"
      @keydown.esc="stopConcert"
    >
      <AuroraSky :paused="exploring" :reduced="reduced" :energy="auroraEnergy" />
      <ValleyStars :paused="exploring" />
      <div class="aura" aria-hidden="true"></div>
      <div v-if="lights || decorations" class="festoon" :class="{ pine: decorations }">
        <div v-for="j in 3" :key="j">
          <button
            v-if="decorations"
            class="bauble"
            type="button"
            :aria-label="'摇动第 ' + j + ' 颗彩球'"
            @click="ring"
          ></button>
          <template v-if="lights">
            <i
              v-for="i in 14"
              :key="i"
              :style="{
                '--x': ((i - 0.5) / 14) * 100 + '%',
                '--y': Math.sin((Math.PI * (i - 0.5)) / 14) * 100 + '%',
                '--offset': -(j * 3 + i * 0.6) + 's',
              }"
            ></i>
          </template>
        </div>
      </div>
      <div class="weather-edge"></div>
      <header class="topbar">
        <RouterLink to="/" class="brand home-link" aria-label="返回首页" title="返回首页">
          <WinterIcon name="prev" />
        </RouterLink>
        <button type="button" class="brand" @click="visit()" title="滚动探索七幕雪夜故事">
          <WinterIcon name="play" />雪夜漫游
        </button>
      </header>

      <div class="town">
        <section class="journey" aria-labelledby="adventure-title">
          <div class="greeting">
            <div class="gilded" lang="en">Merry Christmas</div>
            <h1 id="adventure-title">圣诞奇遇记</h1>
            <div role="status">
              <p :key="concert?.title ?? message" class="wish">
                {{ concert ? '正在演奏《' + concert.title + '》' : message }}
              </p>
            </div>
            <div class="actions">
              <button
                class="concert-button"
                type="button"
                data-winter-ledge="20"
                :aria-pressed="performing"
                @click="toggleConcert()"
              >
                <WinterIcon :name="performing ? 'stop' : 'music'" />
                <span>{{ performing ? '结束演奏' : '听小镇唱歌' }}</span>
              </button>
              <button class="gold-button" type="button" data-winter-ledge="22" @click="shake">
                <WinterIcon name="sparkle" />摇一摇水晶球
              </button>
            </div>
          </div>
          <div class="keepsake">
            <SnowGlobe
              ref="globe"
              :paused="exploring"
              :lights="lights"
              :reduced="reduced"
              @shake="shake"
            />
          </div>
        </section>

        <nav class="stops" aria-label="探索北极小镇">
          <button
            v-for="place in destinations"
            :key="place.id"
            type="button"
            class="destination"
            :aria-label="place.title"
            :title="place.hint"
            aria-haspopup="dialog"
            @click="visit(place)"
          >
            <img :src="place.image" alt="" width="150" height="150" draggable="false" />
            <span>{{ place.title }}</span>
            <WinterIcon v-if="collection.includes(place.id)" name="star" />
          </button>
        </nav>

        <aside class="weather-panel" aria-labelledby="weather-title">
          <h2 id="weather-title"><WinterIcon name="snow" />雪景设置</h2>
          <div class="levels" role="group" aria-label="降雪强度">
            <button
              v-for="(title, i) in ['停雪', '飘雪', '暴风雪']"
              :key="title"
              type="button"
              :aria-pressed="weather === i"
              @click="changeWeather(i)"
            >
              {{ title }}
            </button>
          </div>
          <div class="options">
            <label><input type="checkbox" v-model="lights" />节日灯串</label>
            <label><input type="checkbox" v-model="decorations" />松枝与彩球</label>
            <label><input type="checkbox" v-model="sleigh" />召唤雪橇</label>
          </div>
          <button type="button" class="clear" :disabled="!weather" @click="sweep">扫清积雪</button>
          <div class="tools">
            <button
              type="button"
              class="tool music"
              :aria-pressed="music"
              :aria-label="music ? '关闭音乐' : '开启音乐'"
              @click="toggleMusic"
            >
              <WinterIcon :name="music ? 'music' : 'mute'" />
              {{ music ? '音乐开' : '音乐关' }}
            </button>
            <button
              v-if="canExpand"
              type="button"
              class="tool"
              :aria-label="fullscreen ? '退出全屏' : '进入全屏'"
              @click="toggleFullscreen"
            >
              <WinterIcon :name="fullscreen ? 'shrink' : 'expand'" />
              {{ fullscreen ? '退出' : '全屏' }}
            </button>
          </div>
        </aside>

        <div class="scenes">
          <section
            v-for="place in scenes"
            :ref="(el) => (scenePanels[place.id] = el)"
            :key="place.id"
            :aria-label="place.title"
            class="scene"
            tabindex="-1"
            data-winter-ledge="20"
          >
            <h2>
              <img :src="place.image" alt="" width="36" height="36" />
              {{ place.title }}
              <WinterIcon v-if="collection.includes(place.id)" name="star" />
            </h2>
            <MemoryTree
              v-if="place.view === MemoryTree"
              :ref="setTreeView"
              :paused="exploring"
              @complete="collect(place)"
            />
            <AdventVillage
              v-else
              :paused="exploring"
              :concert="concert"
              :beat="beat"
              :music="music"
              @play="toggleConcert"
              @mute="toggleMusic"
              @lights="lightWindow"
              @stop="stopConcert"
              @complete="collect(place)"
            />
          </section>
        </div>
      </div>
      <canvas ref="snowCanvas" v-show="!!weather" class="snow" aria-hidden="true"></canvas>
      <SleighFlight v-if="sleigh" :paused="exploring" :reduced="reduced" />
      <canvas ref="lightsCanvas" class="window-lights" aria-hidden="true"></canvas>
      <canvas ref="fxCanvas" class="sparkles" aria-hidden="true"></canvas>
      <div v-if="toast" role="status" class="notice">{{ toast }}</div>

      <dialog
        ref="modal"
        :class="{ touring }"
        :aria-label="touring ? '雪夜漫游' : current?.title"
        @click.self="modal.close()"
        @close="exit"
      >
        <template v-if="touring">
          <WinterRide @post="visit(postOffice)" />
          <button type="button" class="stop" aria-label="退出漫游" autofocus @click="modal.close()">
            <WinterIcon name="close" />
          </button>
        </template>
        <div v-else-if="current" class="inside">
          <header class="stop-head">
            <h2 id="stop-title">{{ current.title }}</h2>
            <span
              class="stars"
              role="status"
              :aria-label="'已收集 ' + collection.length + ' 颗奇遇星，共 4 颗'"
            >
              <WinterIcon
                v-for="place in stages"
                :key="place.id"
                name="star"
                :class="{ lit: collection.includes(place.id) }"
              />
            </span>
            <button type="button" class="stop" aria-label="返回小镇" autofocus @click="modal.close()">
              <WinterIcon name="close" />
            </button>
          </header>
          <div class="inside-view">
            <Suspense :key="activeIndex">
              <component :is="current.view" @complete="collect(current)" />
              <template #fallback
                ><p class="preparing" role="status">正在打开{{ current.title }}…</p></template
              >
            </Suspense>
          </div>
          <footer>
            <button type="button" @click="visit(previousStop)">
              <WinterIcon name="prev" />{{ previousStop.title }}
            </button>
            <span>{{
              collection.length === stages.length
                ? '奇遇星已集齐'
                : '奇遇星 ' + collection.length + ' / ' + stages.length
            }}</span>
            <button type="button" @click="visit(nextStop)">
              {{ nextStop.title }}<WinterIcon name="next" />
            </button>
          </footer>
        </div>
      </dialog>
    </article>
  </main>
</template>

<style>
/* The original demo relied on a global reset. Keep it local to the village. */
:where(.christmas-page) {
  height: 100dvh;
  overflow-y: auto;
  background: #081633;
  line-height: 1.5;
}
:where(.christmas-page *) {
  margin: 0;
  padding: 0;
  border: 0 solid;
}
:where(.christmas-page) :where(h1, h2, h3, h4, input, textarea, button) {
  font: inherit;
  color: inherit;
}
:where(.christmas-page) :where(svg, canvas, video, img) {
  display: block;
  vertical-align: middle;
}
:where(.christmas-page img) { max-width: 100%; height: auto; }
:where(.christmas-page [hidden]) { display: none !important; }
</style>
<style scoped src="./adventure.css"></style>
