<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'
import { portrait, readPhoto } from './painting'
import WishIcon from './WishIcon.vue'

const props = defineProps({ sound: Object })
const emit = defineEmits(['pause', 'resume', 'preview', 'enableSound'])
const photos = defineModel('photos')
const recipient = defineModel('recipient')
const blessing = defineModel('blessing')
const openTab = ref('')
const panel = ref(null)
const photoInput = ref(null)
const songInput = ref(null)
const problem = ref('')
const reading = ref(false)
const loading = ref(false)
const track = ref('dream')
const title = ref('')
const tracks = [['dream','星河八音盒'],['birthday','生日快乐歌']]
let disposed = false

function open(tab) {
  openTab.value = tab
  problem.value = ''
  emit('pause')
  nextTick(() => panel.value?.showModal())
}

function close() {
  panel.value.close()
}

function closed() {
  openTab.value = ''
  emit('resume')
}

async function importPhotos(event) {
  const files = Array.from(event.target.files)
  event.target.value = ''
  if (!files.length) return
  reading.value = true
  problem.value = ''
  const slots = 5 - photos.value.length
  const added = []
  for (const file of files.slice(0, slots)) {
    try {
      added.push(await readPhoto(file))
    } catch {
      problem.value = '有照片打不开，请换一张 JPG、PNG 或 WebP 图片。'
    }
    if (disposed) return
  }
  if (!problem.value && files.length > slots) problem.value = '最多放五张照片，已放入前 ' + slots + ' 张。'
  photos.value = [...photos.value, ...added]
  reading.value = false
}

function preview(i) {
  close()
  emit('preview', i)
}

async function select(name, file) {
  if (loading.value) return
  problem.value = ''
  emit('enableSound')
  loading.value = true
  if (await props.sound.select(name, file)) {
    track.value = name
    if (file) title.value = file.name
  }
  loading.value = false
}

function importSong(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (file) select('custom', file)
}

function report(text) {
  problem.value = text
}
defineExpose({ open, report })
onBeforeUnmount(() => { disposed = true })
</script>

<template>
  <dialog ref="panel" aria-labelledby="studio-title" data-clarity-mask="true"
    @close="closed" @click.self="close" @cancel="reading && $event.preventDefault()">
    <article>
      <div class="heading">
        <h2 id="studio-title">
          <WishIcon :name="openTab"/>
          {{ openTab === 'photos' ? '照片与祝福' : '烟花音乐' }}
        </h2>
        <button class="close" aria-label="关闭设置" @click="close"><WishIcon name="close"/></button>
      </div>
      <template v-if="openTab === 'photos'">
        <p>最多选 5 张。点一点照片，用照片里的颜色放烟花。</p>
        <div class="photos">
          <div v-for="(photo,i) in photos" :key="i">
            <button class="preview" :aria-label="'放出照片烟花 ' + (i+1)" @click="preview(i)">
              <canvas :ref="el => portrait(el, photo)" width="168" height="168"></canvas>
            </button>
            <button class="remove" :aria-label="'移除照片 ' + (i+1)" @click="photos = photos.filter(p => p !== photo)">
              <WishIcon name="close"/>
            </button>
          </div>
          <button v-if="photos.length < 5" class="plus" aria-label="添加照片" :disabled="reading" @click="photoInput.click()">
            <WishIcon name="plus"/>
            {{ reading ? '读取中' : '选照片' }}
          </button>
        </div>
        <input ref="photoInput" type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif" @change="importPhotos"/>
        <label>送给谁<input v-model="recipient" type="text" placeholder="孩子的小名（可选）" maxlength="8" autocomplete="off"/></label>
        <label>写祝福<input v-model="blessing" type="text" placeholder="愿你每天都闪闪发光！" maxlength="24" autocomplete="off"/></label>
      </template>
      <template v-else-if="openTab === 'music'">
        <p>选一首喜欢的歌，让烟花跟着音乐跳舞。</p>
        <div class="songs">
          <button v-for="[name,label] of tracks" :key="name" :aria-pressed="track === name" :disabled="loading" @click="select(name)">
            <WishIcon :name="name === 'dream' ? 'music' : 'star'"/> {{ label }}
            <WishIcon v-if="track === name" name="check"/>
          </button>
          <button v-if="title" :aria-pressed="track === 'custom'" :disabled="loading" @click="select('custom')">
            <WishIcon name="music"/><span>{{ title }}</span>
            <WishIcon v-if="track === 'custom'" name="check"/>
          </button>
          <button class="browse" :disabled="loading" @click="songInput.click()">
            <WishIcon name="plus"/>
            {{ loading ? '正在打开音乐…' : title ? '换一首本地音乐' : '选本地音乐' }}
          </button>
        </div>
        <input ref="songInput" hidden type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg" @change="importSong"/>
      </template>
      <p v-if="problem" role="alert">{{ problem }}</p>
      <small>照片和音乐只在本机使用，离开游戏后清除。</small>
      <button class="ok" :disabled="reading || loading" @click="close"><WishIcon name="check"/>好啦</button>
    </article>
  </dialog>
</template>

<style scoped>
dialog {
  width:min(92vw,486px); padding:0; max-height:91dvh; overflow:auto;
  border:2px solid #ffc982; border-radius:26px; color:#fff3d9;
  background:radial-gradient(circle at top right,#673e7e70,transparent 66%),linear-gradient(164deg,#263d7c,#19193e);
  box-shadow:0 24px 80px #060b36cc,inset 0 0 26px #6476fa49;
}
dialog::backdrop { background:#040a28b3; backdrop-filter:blur(5px); }
article { padding:clamp(15px,3.5vw,26px); font-size:clamp(14px,3.5vw,16px); }
button { display:flex; align-items:center; justify-content:center; padding:0; gap:.7em; touch-action:manipulation; }
button:disabled { opacity:.62; cursor:wait; }
svg { width:1.52em; flex:none; }
.heading, h2 { display:flex; align-items:center; justify-content:space-between; }
h2 { margin:0; font-size:1.4em; gap:.48em; color:#ffe99e; }
p { color:#edf0ff; font-weight:500; font-size:.95em; line-height:1.65; margin:.8em 0 1em; }
p[role=alert] { margin-bottom:0; color:#ffb8b8; }
.close { width:42px; height:42px; border-radius:50%; background:#ffffff19; }
label { display:flex; align-items:center; white-space:nowrap; gap:1em; margin-top:.9em; }
input[type=text] {
  width:100%; min-width:0; height:44px; font:500 16px system-ui; color:#fff8e7;
  background:#060f386b; border:1px solid #acb7ef88; border-radius:12px; padding:0 .72em;
  user-select:text; -webkit-user-select:text;
}
input::placeholder { color:#b8bce2; }
.photos { display:grid; grid-template-columns:repeat(5,1fr); gap:10px; }
.photos > div { position:relative; min-width:0; }
.preview, .plus { width:100%; aspect-ratio:1; border-radius:14px; overflow:hidden; }
.preview { border:2px solid #ffdf9e; }
.preview canvas { width:100%; }
.plus { flex-direction:column; gap:0; font-size:clamp(11px,3vw,14px); color:#ffedb6; background:#b5b8ff17; border:1.5px dashed #ffdb8a; }
.remove { position:absolute; right:-6px; top:-7px; width:25px; height:25px; border-radius:50%; background:#873b61; border:1px solid #ffce92; }
.remove svg { width:16px; }
.songs { display:grid; grid-template-columns:minmax(0,1fr); gap:10px; }
.songs button { min-width:0; min-height:52px; background:#a19ad11a; border:1px solid #adbcf850; border-radius:16px; padding:0 1em; justify-content:flex-start; }
.songs span { min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.songs svg:last-child:not(:first-child) { margin-left:auto; }
.songs button[aria-pressed=true] { background:#ffc6521c; color:#ffe79c; border-color:#ffcc75; }
.songs .browse { border:1px dashed #9dbbf4; color:#bdeaff; background:transparent; }
small { display:block; color:#c2c9f6; font-weight:500; margin:1.5em 0 1em; }
.ok { border-radius:24px; height:48px; font-size:1.1em; width:100%; background:linear-gradient(#fff3a4,#ffb456); box-shadow:0 3px #c47642; color:#733729; }
button:active { transform:scale(.96); }
</style>
