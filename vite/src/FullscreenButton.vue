<script setup>
import { computed } from 'vue'
import Icon from './Icon.vue'
import { useFullscreen } from './useFullscreen'

const emit = defineEmits(['error'])
const { supported, fullscreen, toggleFullscreen } = useFullscreen()
const label = computed(() => fullscreen.value ? '退出全屏' : '进入全屏')

async function toggle() {
  try {
    await toggleFullscreen()
  } catch {
    emit('error', '当前浏览器无法切换全屏。')
  }
}
</script>

<template>
  <button v-if="supported" type="button" :aria-label="label" :title="label" @click="toggle">
    <slot :fullscreen>
      <Icon class="fullscreen-icon" :name="fullscreen ? 'shrink' : 'expand'" />
    </slot>
  </button>
</template>
