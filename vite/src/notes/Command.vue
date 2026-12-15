<script setup>
import { onUnmounted, ref } from 'vue'
import Icon from '../Icon.vue'

const props = defineProps({ title: String, code: { type: String, required: true }, image: String })
const status = ref('')
let timeout
async function copy() {
  try {
    await navigator.clipboard.writeText(props.code)
    status.value = '已复制'
  } catch {
    status.value = '请手动复制'
  }
  clearTimeout(timeout)
  timeout = setTimeout(() => { status.value = '' }, 1800)
}
onUnmounted(() => clearTimeout(timeout))
</script>

<template>
  <h3 v-if="title">{{ title }}</h3>
  <div class="snippet">
    <pre><code>{{ code }}</code></pre>
    <button title="复制代码" aria-live="polite" @click="copy">
      <Icon :name="status === '已复制' ? 'check' : 'copy'" />{{ status }}
    </button>
  </div>
  <img v-if="image" :src="image" :alt="title + '的终端截图'" loading="lazy" />
</template>
