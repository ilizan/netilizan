<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import NightSky from './NightSky.vue'
import Icon from '../Icon.vue'
import cake from '../game/art/cake-icon.svg'
import lotus from '../pond/art/lotus.webp'
import tree from '../shengdan/art/tree.webp'
import butterfly from '../garden/art/butterfly.svg'
import engine from '../train/art/train.svg'

const destinations = [
  { name: 'shengdan', title: '圣诞奇遇记', icon: tree },
  { name: 'cake', title: '小兔蛋糕屋', icon: cake },
  { name: 'pond', title: '月光荷塘', icon: lotus },
  { name: 'garden', title: '彩蝶花园', icon: butterfly },
  { name: 'train', title: '拼拼小火车', icon: engine },
]

const paused = ref(matchMedia('(prefers-reduced-motion: reduce)').matches)
const fullscreen = ref(Boolean(document.fullscreenElement))
const canExpand = document.fullscreenEnabled

function syncScreen() { fullscreen.value = Boolean(document.fullscreenElement) }
async function toggleScreen() {
  if (fullscreen.value) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}

onMounted(() => document.addEventListener('fullscreenchange', syncScreen))
onUnmounted(() => document.removeEventListener('fullscreenchange', syncScreen))
</script>

<template>
  <main>
    <NightSky :paused />
    <section>
      <img src="./moon.webp" alt="" class="moon" />
      <h1>ilizan</h1>
      <nav>
        <RouterLink v-for="page in destinations" :key="page.name" :class="page.name" :to="{ name: page.name }">
          <img :src="page.icon" width="36" height="36" alt="" />
          {{ page.title }}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 12h16m-6-6 6 6-6 6" />
          </svg>
        </RouterLink>
      </nav>
    </section>
    <aside>
      <button type="button" :title="paused ? '播放星空动画' : '暂停星空动画'" @click="paused = !paused">
        <Icon :name="paused ? 'play' : 'pause'" />
      </button>
      <button v-if="canExpand" type="button" :title="fullscreen ? '退出全屏' : '全屏'" @click="toggleScreen">
        <Icon :name="fullscreen ? 'shrink' : 'expand'" />
      </button>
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
  top: 19%;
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
  width: min(96%, 750px);
  flex-wrap: wrap;
  margin-top: clamp(14px, 3.8svh, 42px);
  gap: 14px;
}
nav a {
  width: clamp(205px, 29vw, 228px);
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
.cake { color: #fff1f4; border-color: #ffbdcaad; }
.cake svg { color: #ffbdca; }
.pond { color:#edffff; border-color:#95f4e1a6; }
.pond svg { color:#95f4e1; }
.garden { color:#fff1ff; border-color:#e3bdffcc; }
.garden svg { color:#e3bdff; }
.train { color:#ffefe1; border-color:#ffaf79d1; }
.train svg { color:#ffbc85; }
nav a:hover { background: #0b203dd9; }
@media (max-width: 680px) {
  nav { width:min(95%,500px); gap:12px 8px; }
  nav a { width:min(45vw,202px); gap:7px; padding:5px 6px; min-height:54px; font-size:clamp(14px,3.9vw,17px); letter-spacing:.03em; }
  nav img { width:clamp(32px,9.8vw,40px); height:auto; }
  nav svg { display:none; }
}
@media (max-height: 530px) {
  section { top: 7%; }
  nav { width: 95%; gap:8px; }
  nav a { width:min(29vw,190px); min-height:46px; font-size:14px; padding:4px; gap:6px; }
  nav img { width:31px; height:31px; }
  nav svg { display:none; }
}
@media (prefers-reduced-motion: no-preference) {
  nav img { transition: transform .25s; }
  nav a:hover img { transform: rotate(-9deg) scale(1.14); }
}
aside { position: absolute; right: 2vw; bottom: 2vh; color: #e6eeffcc; }
button { width: 44px; height: 44px; }
button:hover { color: white; }
@media (max-aspect-ratio: 6/5) {
  main { background-size: 150% 100%; }
}
</style>
