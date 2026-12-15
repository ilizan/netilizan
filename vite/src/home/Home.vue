<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import NightSky from './NightSky.vue'
import Icon from '../Icon.vue'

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
  min-height: max(420px, 100dvh);
  color: white;
  background: #09162b url('./lake.webp') center / 100% 100% no-repeat;
}
section {
  position: absolute;
  top: 24%;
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
aside, button { display: inline-flex; align-items: center; justify-content: center; }
aside { position: absolute; right: 2vw; bottom: 2vh; color: #e6eeffcc; }
button { width: 44px; height: 44px; }
button:hover { color: white; }
@media (max-aspect-ratio: 6/5) {
  main { background-size: 150% 100%; }
}
</style>
