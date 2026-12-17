import { onBeforeUnmount, onMounted, ref } from 'vue'

export function useFullscreen() {
  const standard = document.fullscreenEnabled
  const supported = standard || document.webkitFullscreenEnabled
  const changeEvent = standard ? 'fullscreenchange' : 'webkitfullscreenchange'
  const isFullscreen = () => Boolean(standard ? document.fullscreenElement : document.webkitFullscreenElement)
  const fullscreen = ref(isFullscreen())

  function sync() {
    fullscreen.value = isFullscreen()
  }

  if (supported) {
    onMounted(() => document.addEventListener(changeEvent, sync))
    onBeforeUnmount(() => document.removeEventListener(changeEvent, sync))
  }

  async function toggleFullscreen() {
    const root = document.documentElement
    if (isFullscreen()) {
      if (standard) await document.exitFullscreen()
      else await document.webkitExitFullscreen()
    } else if (standard) {
      await root.requestFullscreen({ navigationUI: 'hide' })
    } else {
      await root.webkitRequestFullscreen()
    }
  }

  return { supported, fullscreen, toggleFullscreen }
}
