<script setup>
import { onBeforeUnmount, ref } from 'vue'

const video = ref(null)
const busy = ref(false)
const active = ref(false)
const error = ref('')

function stop() {
  const stream = video.value?.srcObject
  stream?.getTracks().forEach(track => track.stop())
  if (video.value) video.value.srcObject = null
  active.value = false
}

async function start() {
  if (!navigator.mediaDevices?.getUserMedia) {
    error.value = '请使用支持媒体设备的浏览器，并通过 HTTPS 或 localhost 访问。'
    return
  }
  busy.value = true
  error.value = ''
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
    if (!video.value || document.hidden) {
      stream.getTracks().forEach(track => track.stop())
      return
    }
    stream.getTracks().forEach(track => track.addEventListener('ended', stop))
    video.value.srcObject = stream
    active.value = true
    await video.value.play()
  } catch (e) {
    stop()
    error.value = e.name === 'NotAllowedError'
      ? '摄像头或麦克风权限被拒绝，请在浏览器设置中允许访问。'
      : '无法启动预览，请确认摄像头和麦克风已连接且未被占用。'
  } finally {
    busy.value = false
  }
}
window.addEventListener('pagehide', stop)
onBeforeUnmount(() => {
  window.removeEventListener('pagehide', stop)
  stop()
})
</script>

<template>
  <p>开启后会请求摄像头和麦克风权限。预览在本机进行，默认静音。</p>
  <button :disabled="busy" @click="active ? stop() : start()">
    {{ busy ? '正在启动…' : active ? '停止预览' : '开启预览' }}
  </button>
  <p v-if="error" role="alert">{{ error }}</p>
  <video ref="video" autoplay muted playsinline></video>
</template>

<style scoped>
video { display: block; width: 100%; aspect-ratio: 16/9; margin-top: 20px; background: #101f37; border-radius: 12px; }
button { background: #215dc0; color: white; border-radius: 8px; padding: 8px 18px; }
[role=alert] { color: #a42736; }
</style>

