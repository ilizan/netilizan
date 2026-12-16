import { ref, onBeforeUnmount } from 'vue'
import { createMusic } from './music'

const clips = import.meta.glob(['../garden/voice/*.mp3', '../train/voice/*.mp3'], {
  eager: true, query: '?url', import: 'default',
})

export function useSound(game) {
  const music = createMusic(game)
  const muted = ref(false)
  let started = false

  function play(effect, speech, index = 0) {
    if (muted.value || document.hidden) return
    started = true
    music.start()
    if (effect) music.effect(effect, index)
    if (speech) music.speak(clips['../' + game + '/voice/' + speech + '.mp3'])
  }

  function toggle(hint) {
    muted.value = !muted.value
    if (muted.value) music.pause()
    else play(null, hint)
  }

  function sync() {
    if (document.hidden || muted.value) music.pause()
    else if (started) music.start()
  }

  document.addEventListener('visibilitychange', sync)
  window.addEventListener('pagehide', music.pause)
  window.addEventListener('pageshow', sync)
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', sync)
    window.removeEventListener('pagehide', music.pause)
    window.removeEventListener('pageshow', sync)
    music.destroy()
  })

  return { muted, toggle, play }
}
