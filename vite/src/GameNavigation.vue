<script setup>
import { ref, watch } from 'vue'
import Icon from './Icon.vue'
import { useFullscreen } from './useFullscreen'

defineProps({ dark: Boolean })
const { fullscreen } = useFullscreen()
const pure = ref(false)
watch(fullscreen, active => {
  if (!active) pure.value = false
})
</script>

<template>
  <div class="game-nav" :class="{ dark }">
    <!-- Keep the toggle under the same fingertip when the home link disappears. -->
    <div :style="{ visibility: pure ? 'hidden' : undefined }" :inert="pure || undefined">
      <slot />
    </div>
    <button v-if="fullscreen" type="button" aria-label="纯净模式" :aria-pressed="pure"
      :title="pure ? '关闭纯净模式' : '开启纯净模式'" @click="pure = !pure">
      纯净
      <Icon v-if="pure" name="check" />
    </button>
  </div>
</template>

<style scoped>
button {
  position:relative; padding:0; pointer-events:auto; touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;
  border:2px solid currentColor; border-radius:50%;
  font:700 clamp(13px,min(1.7vw,2.15dvh),21px)/1 'Microsoft YaHei','PingFang SC',sans-serif;
  background:linear-gradient(#fffef5,#ffe7af);
  box-shadow:inset 0 2px 1px #fff9,inset 0 -3px 3px #c979384d,0 3px 0 #71352060;
}
.dark button {
  color:#ffeab6; border:1.5px solid #f5d797;
  background:linear-gradient(145deg,#404e84,#111e43);
  box-shadow:inset 0 2px 4px #ffffff35,0 3px 6px #020b2566;
}
button[aria-pressed=true] {
  color:white; background:linear-gradient(#16866b,#076356);
  border-color:#b6ffdf; box-shadow:inset 0 2px 3px #00504480,0 2px 5px #082e3e55;
}
.game-nav button svg {
  position:absolute; right:-8%; bottom:-6%; width:43%; height:auto;
  color:#075947; background:#b6ffdf; border:1px solid #076356;
  border-radius:50%; stroke-width:3;
}
button:active { scale:.94; }
button:focus-visible { outline:3px solid #1092ff; outline-offset:3px; }
</style>
