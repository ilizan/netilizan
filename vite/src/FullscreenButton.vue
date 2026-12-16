<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from './Icon.vue'

const emit = defineEmits(['error'])
const root = document.documentElement
const standard = document.fullscreenEnabled
const supported = standard || document.webkitFullscreenEnabled
const changeEvent = standard ? 'fullscreenchange' : 'webkitfullscreenchange'
const isFullscreen = () => Boolean(standard ? document.fullscreenElement : document.webkitFullscreenElement)
const fullscreen = ref(isFullscreen())
const label = computed(() => fullscreen.value ? '退出全屏' : '进入全屏')

function sync() {
  fullscreen.value = isFullscreen()
}

async function toggle() {
  try {
    if (isFullscreen()) {
      if (standard) await document.exitFullscreen()
      else await document.webkitExitFullscreen()
    } else if (standard) {
      await root.requestFullscreen({ navigationUI: 'hide' })
    } else {
      await root.webkitRequestFullscreen()
    }
  } catch {
    emit('error', '当前浏览器无法切换全屏。')
  }
}

if (supported) {
  onMounted(() => document.addEventListener(changeEvent, sync))
  onBeforeUnmount(() => document.removeEventListener(changeEvent, sync))
}
</script>

<template>
  <button v-if="supported" type="button" :aria-label="label" :title="label" @click="toggle">
    <slot :fullscreen>
      <Icon class="fullscreen-icon" :name="fullscreen ? 'shrink' : 'expand'" />
    </slot>
  </button>
</template>
