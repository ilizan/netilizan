<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import StarGroup from './StarGroup.vue'

const props = defineProps({ paused: Boolean })
const emit = defineEmits(['complete'])
const stage = ref(null)
const picker = ref(null)
const backButton = ref(null)
const expanded = ref(false)
const selected = ref(null)
const error = ref('')
const camera = ref('off')
const photos = shallowRef({})
const pointers = new Map()
let scene,
  done = false,
  moved = false
let controller, visibility
const inView = ref(true)
const ready = ref(false)

const wishes = [
  '愿你抬头看星星时，刚好有人陪你一起许愿。',
  '愿今年的最后一场雪，落在你喜欢的城市。',
  '愿你赶得上回家的车，也等得到想见的人。',
  '愿你每次推开家门，都有暖黄的灯光迎接你。',
  '愿你的十二月有热可可、烤栗子，还有长长的拥抱。',
  '愿藏在心里的小计划，明年都能慢慢实现。',
  '愿你把疲惫留在昨夜，醒来时窗外正好放晴。',
  '愿你在平凡的日子里，也常常收到意外的惊喜。',
  '愿你有勇气出发，也有时间沿途看风景。',
  '愿新的一岁，常有好梦，醒来还有好消息。',
  '愿每一封写给远方的信，都能等到回音。',
  '愿你遇见的人，懂你的玩笑，也听得懂你的沉默。',
  '愿今夜的风，替你把想念送到那个人身边。',
  '愿你在忙碌的日子里，也记得给自己买束花。',
  '愿你在下一场初雪来临前，去到想去的地方。',
]

// The star and four tiers of ornaments are native buttons. The renderer
// positions them directly to avoid a reactive component update on every tick.
const markers = [{ y: 0.965, radius: 0, angle: 0, orbit: 0 }]
for (let row = 0; row < 4; row++) {
  const count = 2 + row
  for (let i = 0; i < count; i++) {
    markers.push({
      y: 0.52 - row * 0.4 + (i % 2 ? 0.055 : -0.055),
      radius: 0.205 + row * 0.174,
      angle: [0.17, 0.83, -0.64, 0.19][row] + (i * Math.PI * 2) / count,
      orbit: [0.4, 1.05, -0.73, 0.19][row] + (i * Math.PI * 2) / count,
    })
  }
}

function complete() {
  if (!done) {
    done = true
    emit('complete')
  }
}

defineExpose({ pulse: (colour) => scene?.pulse(colour) })

function scatter(value = !expanded.value) {
  expanded.value = value
  scene.scatter(value)
  complete()
}

function rotate(delta) {
  scene.rotate(delta)
  complete()
}

function zoom(factor) {
  scene.zoom(factor)
  complete()
}

function wheelZoom(event) {
  const scrollArea = stage.value.closest('main')
  if (scrollArea?.scrollHeight > scrollArea?.clientHeight && !stage.value.matches(':focus-within'))
    return
  event.preventDefault()
  zoom(Math.exp(-event.deltaY * 0.001))
}

function holdOrnament(event) {
  // A rotating ornament can pass under a stationary pointer.
  if (event.type === 'pointermove' && !event.movementX && !event.movementY) return
  scene?.hold()
}

function pointerDown(event) {
  if (event.button !== 0) return
  if (!pointers.size) {
    moved = false
    scene.setDragging(true)
  }
  pointers.set(event.pointerId, event)
  const target = event.target.closest('button') || stage.value
  target.setPointerCapture(event.pointerId)
}

function pointerMove(event) {
  const previous = pointers.get(event.pointerId)
  if (!previous) return
  const dx = event.clientX - previous.clientX
  if (pointers.size === 2) {
    const other = [...pointers.values()].find((p) => p.pointerId !== event.pointerId)
    const distance = (p) => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY)
    const before = distance(previous)
    if (before > 5 && distance(event) > 5) zoom(distance(event) / before)
  } else {
    if (!moved && Math.abs(dx) < 4) return
    rotate(dx * 0.012)
  }
  moved = true
  pointers.set(event.pointerId, event)
}

function pointerEnd(event) {
  if (pointers.delete(event.pointerId) && !pointers.size) scene.setDragging(false)
}

function reveal(index, event) {
  if (event?.detail && moved) return
  selected.value = index
  nextTick(() => backButton.value?.focus({ preventScroll: true }))
  complete()
}

function dismiss() {
  const button = markers[selected.value].el
  selected.value = null
  nextTick(() => {
    if (button?.checkVisibility?.({ visibilityProperty: true }))
      button.focus({ preventScroll: true })
    else stage.value?.focus({ preventScroll: true })
  })
}

function stopCamera() {
  controller?.abort()
  controller = null
  camera.value = 'off'
}

function stopWhenHidden() {
  if (document.hidden) stopCamera()
}

function handleGesture(gesture) {
  if (gesture === 'pinch') {
    if (selected.value !== null) return
    const photosOnTree = Object.keys(photos.value).map(Number)
    const choices = photosOnTree.length ? photosOnTree : markers.map((_, i) => i)
    reveal(choices[Math.floor(Math.random() * choices.length)])
  } else if (gesture === 'open' || gesture === 'fist') {
    if (selected.value !== null) dismiss()
    scatter(gesture === 'open')
  }
}

async function toggleCamera() {
  if (controller) return stopCamera()
  error.value = ''
  camera.value = 'loading'
  controller = new AbortController()
  const { signal } = controller
  const failed = (reason) => {
    if (signal.aborted) return
    stopCamera()
    error.value =
      reason?.message && /[\u4e00-\u9fff]/.test(reason.message)
        ? reason.message
        : '暂时无法开启手势，请用拖动或点击体验。'
  }
  try {
    const { startHandGesture } = await import('./handGesture.js')
    if (signal.aborted) return
    await startHandGesture(
      (gesture) => {
        if (!signal.aborted) handleGesture(gesture)
      },
      signal,
      failed,
    )
    if (!signal.aborted) camera.value = 'on'
  } catch (reason) {
    failed(reason)
  }
}

// Only the downscaled copies are retained, in memory, until the scene closes.
async function readPhoto(file) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const ratio = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight))
    const surface = document.createElement('canvas')
    surface.width = Math.max(1, Math.round(image.naturalWidth * ratio))
    surface.height = Math.max(1, Math.round(image.naturalHeight * ratio))
    surface.getContext('2d').drawImage(image, 0, 0, surface.width, surface.height)
    return surface.toDataURL('image/jpeg', 0.88)
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function addPhotos(event) {
  const files = Array.from(event.target.files)
  event.target.value = ''
  if (!files.length) return
  error.value = files.length > 14 ? '树上有 14 个位置，已选择前 14 张' : ''
  const slots = markers
    .map((_, i) => i)
    .slice(1)
    .sort((a, b) => markers[b].depth - markers[a].depth)
    .sort((a, b) => Number(!!photos.value[a]) - Number(!!photos.value[b]))
  let first
  for (const file of files.slice(0, slots.length)) {
    try {
      const src = await readPhoto(file)
      if (!scene) return
      const slot = slots.shift()
      first ??= slot
      photos.value = { ...photos.value, [slot]: src }
    } catch {
      error.value = '有照片无法打开，请换一张 JPG、PNG 或 WebP 图片。'
    }
  }
  if (first && scene) reveal(first)
}

watch([() => props.paused, selected, inView], ([paused, selection, visible]) => {
  scene?.pause(paused || selection !== null || !visible)
  if (paused || !visible) stopCamera()
})
onMounted(async () => {
  document.addEventListener('visibilitychange', stopWhenHidden)
  visibility = new IntersectionObserver(([entry]) => (inView.value = entry.isIntersecting))
  visibility.observe(stage.value)
  try {
    // Keep the town interactive while the 3D renderer downloads.
    const { createMemoryTree } = await import('./memoryTreeScene.js')
    if (!stage.value) return
    scene = createMemoryTree(stage.value, markers)
    scene.pause(props.paused || !inView.value)
    ready.value = true
  } catch {
    error.value = '圣诞树加载失败，请刷新重试。'
  }
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', stopWhenHidden)
  visibility?.disconnect()
  stopCamera()
  scene?.destroy()
  scene = null
})
</script>

<template>
  <section class="memory-tree" aria-label="星光圣诞树">
    <div
      ref="stage"
      class="tree-stage"
      role="group"
      aria-label="拖动或按左右键旋转圣诞树，双指或滚轮缩放，点击彩球查看祝福"
      tabindex="0"
      :inert="!ready || selected !== null"
      @pointerdown="pointerDown"
      @pointermove="pointerMove"
      @pointerup="pointerEnd"
      @pointercancel="pointerEnd"
      @lostpointercapture="pointerEnd"
      @wheel="wheelZoom"
      @keydown.left.prevent="rotate(-0.28)"
      @keydown.right.prevent="rotate(0.28)"
    >
      <svg class="sky" viewBox="0 0 840 430" preserveAspectRatio="none" aria-hidden="true">
        <StarGroup :paused="paused || selected !== null">
          <circle
            v-for="i in 178"
            :key="i"
            :cx="(i * 41.853) % 840"
            :cy="(i * i * 17.4) % 430"
            :r="0.6 + (i % 5) * 0.29"
            fill="#f2ecbe"
            :opacity="0.18 + (i % 4) * 0.15"
          />
        </StarGroup>
        <path d="M0 285 Q130 321 263 380T840 280V430H0Z" fill="#102d3b" />
        <g
          v-for="i in 45"
          :key="'pine-' + i"
          :transform="`translate(${i * 20 - 40} ${398 - Math.abs(23 - i) * 3 + ((i * 19) % 25)}) scale(${0.35 + ((i * 0.41) % 0.72)})`"
        >
          <path
            d="M0-109 -12-73 -6-77 -20-48 -11-51 -26-19 -15-23 -34 10 34 10 15-23 26-19 11-51 20-48 6-77 12-73Z"
            fill="#0b2330"
          />
        </g>
        <path d="M0 304 Q210 413 400 387T840 310V430H0Z" fill="#0a1d2a" />
      </svg>
      <span class="halo"></span>
      <canvas aria-hidden="true"></canvas>
      <button
        v-for="(marker, i) in markers"
        :key="i"
        type="button"
        :ref="(el) => (marker.el = el)"
        :aria-label="photos[i] ? '查看照片 ' + i : i ? '打开彩球祝福 ' + i : '打开星星祝福'"
        class="charm"
        :class="{ topper: !i }"
        @pointermove="holdOrnament"
        @focus="holdOrnament"
        @click="reveal(i, $event)"
      >
        <span v-if="!i" class="star"></span>
        <img v-else-if="photos[i]" :src="photos[i]" alt="" draggable="false" />
        <span v-else class="bauble" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
            <path
              d="M12 1v22M2.5 6.5l19 11m0-11-19 11M8.5 3.5 12 7l3.5-3.5M8.5 20.5 12 17l3.5 3.5M3 10.5l4.5-1L6 5m12 0-1.5 4.5 4.5 1M3 13.5l4.5 1L6 19m12 0-1.5-4.5 4.5-1"
            />
          </svg>
        </span>
      </button>
    </div>
    <div class="tree-tools" :inert="selected !== null">
      <p role="status">
        <template v-if="error">{{ error }}</template>
        <template v-else-if="!ready">正在点亮圣诞树…</template>
        <template v-else-if="camera === 'loading'">正在加载手势识别，画面只在本地处理…</template>
        <template v-else-if="camera === 'on'"
          >本地识别中 · 张手散开 · 握拳聚拢 · 捏合抽取照片或祝福</template
        >
        <template v-else>拖动旋转 · 双指或滚轮缩放 · 点彩球拆祝福</template>
      </p>
      <div :inert="!ready">
        <button type="button" @click="scatter()">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m10 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM19 2v6m-3-3h6M19 16v5m-2.5-2.5h5" />
          </svg>
          {{ expanded ? '聚成圣诞树' : '散成星海' }}
        </button>
        <button type="button" title="照片仅保留在本次体验中" @click="picker.click()">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="9" r="1.5" />
            <path d="m4 18 5-5 3 3 4-5 5 6" />
          </svg>
          挂上照片
        </button>
        <button
          type="button"
          :aria-pressed="camera !== 'off'"
          title="使用摄像头在本地识别手势"
          @click="toggleCamera"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="6" width="14" height="12" rx="2" />
            <path d="M16 10 22 6v12l-6-4Z" />
          </svg>
          {{ camera === 'off' ? '开启摄像头' : '关闭摄像头' }}
        </button>
        <input
          ref="picker"
          type="file"
          multiple
          hidden
          accept="image/jpeg,image/png,image/webp"
          @change="addPhotos"
        />
      </div>
    </div>
    <div
      v-if="selected !== null"
      class="wish-backdrop"
      @click.self="dismiss"
      @keydown.esc.stop.prevent="dismiss"
    >
      <article class="wish" role="dialog" aria-modal="true" aria-label="圣诞祝福">
        <img v-if="photos[selected]" :src="photos[selected]" alt="你挂在圣诞树上的照片" />
        <strong v-else>Merry Christmas</strong>
        <p>{{ wishes[selected] }}</p>
        <small v-if="photos[selected]">照片仅在本次体验中可见</small>
        <button ref="backButton" type="button" @click="dismiss">回到树下</button>
        <button v-if="camera !== 'off'" type="button" @click="stopCamera">关闭摄像头</button>
      </article>
    </div>
  </section>
</template>

<style scoped>
.memory-tree {
  container-type: inline-size;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  height: 100%;
  width: 100%;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  color: #fff1cb;
  background: radial-gradient(
    ellipse at 50% 75%,
    #26595c 0%,
    #123641 38%,
    #0c2336 58%,
    #071424 94%
  );
  font:
    14px/1.5 'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
}
.memory-tree button {
  box-sizing: border-box;
  cursor: pointer;
  font: inherit;
  color: inherit;
  margin: 0;
}
.memory-tree button:focus-visible,
.tree-stage:focus-visible {
  outline: 2px solid #ffdd7c;
  outline-offset: -2px;
}
.tree-stage {
  position: relative;
  touch-action: pan-y;
  user-select: none;
  overflow: hidden;
  cursor: grab;
}
.tree-stage:active {
  cursor: grabbing;
}
.tree-stage canvas,
.sky {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.halo {
  position: absolute;
  bottom: 5%;
  left: 50%;
  width: min(80%, 340px);
  height: 9%;
  transform: translateX(-50%);
  background: radial-gradient(ellipse, #a0f6cc46, transparent 69%);
  border-radius: 50%;
  border-bottom: 1px solid #ffdf9344;
}
.charm {
  visibility: hidden;
  position: absolute;
  left: 50%;
  top: 50%;
  width: 40px;
  height: 40px;
  padding: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: none;
  background: none;
  touch-action: pan-y;
}
.charm > * {
  pointer-events: none;
  transition: transform 0.22s ease-out;
}
.charm:is(:hover, :focus-visible) > * {
  transform: scale(1.25);
}
.star {
  width: 48px;
  height: 48px;
  background: repeating-conic-gradient(
    from 0deg,
    #fff8c9 0deg,
    #ffcb53 36deg,
    #e69c2f 36deg,
    #fff394 72deg
  );
  clip-path: polygon(
    50% 0,
    62% 34%,
    100% 36%,
    70% 60%,
    81% 96%,
    50% 75%,
    19% 96%,
    30% 60%,
    0 36%,
    38% 34%
  );
}
.topper {
  filter: drop-shadow(0 0 5px #ffd86c) drop-shadow(0 0 21px #febc45);
  width: 48px;
  height: 48px;
}
.bauble {
  --berry: #d53837;
  position: relative;
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 50%;
  border: 1px solid #ffdd8b;
  box-shadow:
    0 0 9px #ffd17675,
    inset 0 -2px 3px #f49f65aa;
  background:
    radial-gradient(circle at 32% 24%, #fff 2%, #ffeed08c 8%, transparent 24%),
    radial-gradient(circle at 43% 35%, var(--berry) 38%, #310b1a 83%);
}
.charm:nth-of-type(3n) .bauble {
  --berry: #e29831;
}
.charm:nth-of-type(5n) .bauble {
  --berry: #406eb0;
}
.bauble::before {
  content: '';
  position: absolute;
  top: -5px;
  height: 5px;
  width: 8px;
  border-radius: 2px;
  background: linear-gradient(90deg, #b98b40, #ffefb2, #e1a942);
}
.bauble svg {
  width: 68%;
  color: #fff0c6;
}
.charm img {
  width: 46px;
  max-width: none;
  height: 50px;
  object-fit: cover;
  border: solid #fff5d8;
  border-width: 3px 3px 7px;
  border-radius: 2px;
  box-shadow: 0 0 10px #ffdc8d88;
  rotate: -7deg;
}
.charm:nth-of-type(even) img {
  rotate: 6deg;
}
.tree-tools {
  background: #0a1d2a;
  text-align: center;
  padding: 0 8px 15px;
}
.tree-tools p {
  font-size: 12px;
  letter-spacing: 0.04em;
  color: #bfd2d4;
  margin: 0 0 10px;
}
.tree-tools div,
.tree-tools button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.tree-tools button,
.wish button {
  white-space: nowrap;
  min-height: 40px;
  padding: 0 18px;
  border: 1px solid #f0d59975;
  border-radius: 30px;
  background: #ffffff0a;
}
.tree-tools button:first-child,
.wish button {
  color: #183a38;
  background: #f5d699;
}
.tree-tools button:hover,
.wish button:hover {
  filter: brightness(1.18);
}
.tree-tools svg {
  width: 17px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linejoin: round;
}
.wish-backdrop {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: #040e1aa8;
  backdrop-filter: blur(6px);
}
.wish {
  box-sizing: border-box;
  width: min(85%, 345px);
  max-height: 96%;
  overflow: auto;
  text-align: center;
  padding: 22px;
  border-radius: 10px;
  background: #fff6df;
  border: 1px solid #e1b564;
  outline: 1px solid #d29e55;
  outline-offset: -7px;
  color: #20413c;
}
.wish strong {
  font:
    italic 26px/1.5 Georgia,
    serif;
  color: #a42f32;
}
.wish img {
  display: block;
  width: 100%;
  height: min(33vh, 240px);
  object-fit: contain;
}
.wish p {
  font:
    600 17px/1.8 'Songti SC',
    'SimSun',
    serif;
  margin: 16px 0;
  text-wrap: balance;
}
.wish small {
  display: block;
  margin-bottom: 12px;
}
.wish button {
  background: #165248;
  color: #fff6df;
}
.wish button + button {
  margin-left: 5px;
}
@container (max-width: 450px) {
  .tree-tools button {
    padding: 0 11px;
    gap: 5px;
  }
  .tree-tools div {
    gap: 6px;
  }
}
@container (max-width: 380px) {
  .tree-tools button,
  .wish button {
    padding: 0 10px;
    font-size: 13px;
  }
  .tree-tools svg {
    display: none;
  }
  .tree-tools p {
    letter-spacing: 0;
  }
}
@container (max-width: 275px) {
  .tree-tools button {
    padding: 0 5px;
    font-size: 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .charm > * {
    transition: none;
  }
}
</style>
