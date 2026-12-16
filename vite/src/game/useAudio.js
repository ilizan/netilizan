import { onBeforeUnmount, ref } from 'vue'
import { createSounds } from './sounds'

const voices = import.meta.glob('./voice/*.mp3', { eager: true, query: '?url', import: 'default' })

export function useAudio() {
  const music = createSounds()
  const voice = new Audio()
  const muted = ref(false)
  let started = false
  let delay

  function silence() {
    clearTimeout(delay)
    voice.onended = null
    voice.pause()
  }

  function play(effect, speech, followUp) {
    if (muted.value || document.hidden) return
    started = true
    music.start()
    if (effect) music.effect(effect)
    silence()
    if (!speech) return
    voice.src = voices['./voice/' + speech + '.mp3']
    if (followUp) voice.onended = () => { delay = setTimeout(() => play(null, followUp), 500) }
    voice.play().catch(() => {})
  }

  function pause() {
    silence()
    music.pause()
  }

  function toggle(hint) {
    muted.value = !muted.value
    if (muted.value) pause()
    else play('tab', hint)
  }

  function resume() {
    if (started && !muted.value && !document.hidden) music.start()
  }

  function visibility() {
    if (document.hidden) pause()
    else resume()
  }
  document.addEventListener('visibilitychange', visibility)
  window.addEventListener('pagehide', pause)
  window.addEventListener('pageshow', resume)
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', visibility)
    window.removeEventListener('pagehide', pause)
    window.removeEventListener('pageshow', resume)
    silence()
    voice.removeAttribute('src')
    music.destroy()
  })

  return { play, muted, toggle }
}
