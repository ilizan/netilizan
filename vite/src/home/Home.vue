<script setup>
import { onUnmounted, ref, shallowRef } from 'vue'
import { loadRouteLocation, onBeforeRouteLeave, useRouter } from 'vue-router'
import FullscreenButton from '../FullscreenButton.vue'
import NightSky from './NightSky.vue'
import Icon from '../Icon.vue'
import cake from '../game/art/cake-icon.svg'
import wish from '../wish/art/icon.svg'
import kingdom from '../wish/art/kingdom.svg'
import ice from '../treats/ice/icon.svg'
import pizza from '../treats/pizza/icon.svg'
import juice from '../treats/juice/icon.svg'
import lotus from '../pond/art/lotus.webp'
import tree from '../shengdan/art/tree.webp'
import butterfly from '../garden/art/butterfly.svg'
import engine from '../train/art/train.svg'
import valley from '../shengdan/art/valley.webp'
import glade from '../garden/art/glade.webp'

const destinations = [
  { name: 'wish', title: '星愿烟花秀', icon: wish, background: kingdom },
  { name: 'cake', title: '小兔蛋糕屋', icon: cake },
  { name: 'ice', title: '企鹅冰淇淋', icon: ice },
  { name: 'pizza', title: '熊猫披萨店', icon: pizza },
  { name: 'juice', title: '小猫果汁吧', icon: juice },
  { name: 'shengdan', title: '圣诞奇遇记', icon: tree, background: valley },
  { name: 'pond', title: '月光荷塘', icon: lotus },
  { name: 'garden', title: '彩蝶花园', icon: butterfly, background: glade },
  { name: 'train', title: '拼拼小火车', icon: engine },
]

const paused = ref(matchMedia('(prefers-reduced-motion: reduce)').matches)
const opening = shallowRef(null)
const failed = ref('')
const router = useRouter()
const preparing = new Map()

// Start on press, but only navigate on click. A cancelled touch stays on the home page.
function prepare(event, name) {
  if (event.button !== 0 || !event.isPrimary || preparing.has(name)) return
  const request = loadRouteLocation(router.resolve({ name }))
    .catch(() => {}) // Normal navigation handles any import failure.
    .finally(() => preparing.delete(name))
  preparing.set(name, request)
}

// Show feedback before Vue Router waits for the destination's script and styles.
onBeforeRouteLeave(async to => {
  failed.value = ''
  opening.value = destinations.find(page => page.name === to.name)
  if (opening.value?.background) {
    const image = new Image()
    image.fetchPriority = 'low'
    image.src = opening.value.background
  }
  await preparing.get(to.name)
})

onUnmounted(router.onError((error, to) => {
  if (!opening.value || opening.value.name !== to.name) return
  failed.value = opening.value.title
  opening.value = null
}))

function reload() {
  location.reload()
}
</script>

<template>
  <main>
    <NightSky :paused="paused || !!opening" />
    <section>
      <img src="./moon.webp" alt="" class="moon" />
      <h1>ilizan</h1>
      <nav>
        <RouterLink v-for="page in destinations" :key="page.name" :class="[page.name, { opening: opening === page }]"
          :to="{ name: page.name }" :aria-busy="opening === page"
          @pointerdown="prepare($event, page.name)"
          @click.capture="opening === page && $event.preventDefault()">
          <img :src="page.icon" width="36" height="36" alt="" />
          {{ page.title }}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 12h16m-6-6 6 6-6 6" />
          </svg>
        </RouterLink>
      </nav>
      <div class="status" role="status" aria-atomic="true">
        <span v-if="opening" class="loading">正在打开{{ opening.title }}…</span>
        <span v-else-if="failed">{{ failed }}打开失败，<button type="button" @click="reload">刷新重试</button></span>
      </div>
    </section>
    <aside>
      <button type="button" :title="paused ? '播放星空动画' : '暂停星空动画'" @click="paused = !paused">
        <Icon :name="paused ? 'play' : 'pause'" />
      </button>
      <FullscreenButton />
    </aside>
  </main>
</template>

<style scoped>
main {
  position: relative;
  min-height: max(320px, 100dvh);
  color: white;
  background: #09162b url('./lake.webp') center / 100% 100% no-repeat;
}
section {
  position: absolute;
  top: clamp(22px, 50svh - 242px, 19%);
  width: 100%;
  text-align: center;
}
.moon {
  display: block;
  margin: auto;
  width: clamp(56px, 10svh, 112px);
  border-radius: 50%;
  box-shadow: 0 0 22px 3px #ccdeff75, 0 0 85px 30px #8dbbfc42;
}
h1 {
  margin: 2.5svh 0 0;
  font: 400 clamp(60px, min(24vw, 13svh), 150px)/1 'Times New Roman', serif;
  letter-spacing: .055em;
  padding-left: .055em;
  text-shadow: 0 2px 30px #9dbaf755;
}
nav, nav a, aside, button { display: inline-flex; align-items: center; justify-content: center; }
nav {
  display: inline-grid;
  grid-template-columns: repeat(3, 1fr);
  width: min(95%, 724px);
  margin-top: clamp(14px, 3.8svh, 42px);
  gap: 14px;
}
nav a {
  -webkit-tap-highlight-color: transparent;
  min-width: 0;
  min-height: 60px;
  font-size: clamp(16px, 2.3vw, 18px);
  white-space:nowrap;
  gap: 10px;
  padding: 7px 15px 7px 12px;
  border-radius: 36px;
  color: #fff6de;
  border: 1px solid #ffdf9b99;
  background: #0b203db5;
  box-shadow: 0 5px 22px #06173930, inset 0 0 12px #fff1c514;
  letter-spacing: .1em;
}
nav svg { margin-left:auto; }
nav img { width:42px; height:42px; object-fit:contain; }
.shengdan svg { color: #ffdf99; }
.wish { color: #ffefbc; border-color: #ffdc8cd6; background: linear-gradient(110deg,#342552c9,#162c50dc); }
.wish svg { color: #ffdb89; }
.cake { color: #fff1f4; border-color: #ffbdcaad; }
.cake svg { color: #ffbdca; }
.ice { color: #f0faff; border-color: #a9dcffbd; }
.ice svg { color: #a9dcff; }
.pizza { color: #fff4e9; border-color: #ffab82cc; }
.pizza svg { color: #ffab82; }
.juice { color: #fffee4; border-color: #e0ee8bb8; }
.juice svg { color: #e0ee8b; }
.pond { color:#edffff; border-color:#95f4e1a6; }
.pond svg { color:#95f4e1; }
.garden { color:#fff1ff; border-color:#e3bdffcc; }
.garden svg { color:#e3bdff; }
.train { color:#ffefe1; border-color:#ffaf79d1; }
.train svg { color:#ffbc85; }
nav a:hover { background: #0b203dd9; }
nav a.opening {
  cursor: progress;
  background: #142f53;
  box-shadow: 0 0 18px #ffdf9938, inset 0 0 12px #fff1c524;
}
.status { margin-top: 14px; font-size: 15px; color: #fff6de; text-shadow: 0 1px 5px #071934; }
.status span {
  display: inline-flex; align-items: center;
  border-radius: 24px; padding: 6px 14px;
  background: #09162bcc;
}
.status button { color: #ffdf99; padding: 6px 0; text-decoration: underline; }
.loading::before {
  content: ''; width: 14px; height: 14px; margin-right: 10px;
  border: 2px solid #ffdf9944; border-top-color: #ffdf99; border-radius: 50%;
  animation: spin .8s linear infinite;
}
@keyframes spin { to { transform: rotate(1turn); } }
@media (prefers-reduced-motion: reduce) {
  .loading::before { animation: none; }
}
@media (max-width: 940px) {
  nav { gap:12px 8px; }
  nav a { gap:7px; padding:5px 6px; min-height:54px; font-size:clamp(14px,3.9vw,17px); letter-spacing:.03em; }
  nav img { width:clamp(32px,9.8vw,40px); height:auto; }
  nav svg { display:none; }
}
@media (max-width: 560px) {
  section { top:clamp(12px, 50svh - 278px, 17%); }
  nav { grid-template-columns: repeat(2, 1fr); max-width:480px; }
  nav a.wish { grid-column:1/-1; width: min(64vw,260px); justify-self:center; }
}
@media (max-height: 530px) {
  section { top: 4%; }
  .moon { width: 10svh; }
  h1 { font-size: 12svh; margin-top: 1svh; }
  nav { width: 95%; max-width:800px; gap:8px; }
  nav a { min-height:46px; font-size:14px; padding:4px; gap:6px; }
  nav img { width:31px; height:31px; }
  nav svg { display:none; }
  .status { margin-top:6px; }
}
@media (max-height: 530px) and (min-width: 536px) {
  nav { grid-template-columns:repeat(3, 1fr); max-width:610px; }
  nav a.wish { grid-column:auto; width:auto; justify-self:stretch; }
}
@media (max-width: 535px) and (max-height: 530px) {
  main { min-height: 490px; }
}
@media (prefers-reduced-motion: no-preference) {
  nav img { transition: transform .25s; }
  nav a:hover img { transform: rotate(-9deg) scale(1.14); }
}
aside { position: absolute; right: max(2vw, env(safe-area-inset-right)); bottom: max(2vh, env(safe-area-inset-bottom)); color: #e6eeffcc; }
aside button { width: 44px; height: 44px; filter: drop-shadow(0 1px 3px #061332); }
button:hover { color: white; }
@media (max-aspect-ratio: 6/5) {
  main { background-size: 150% 100%; }
}
</style>
