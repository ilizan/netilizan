<script setup>
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import StarGroup from './StarGroup.vue'
import WinterIcon from './WinterIcon.vue'

const props = defineProps({ paused: Boolean, concert: Object, beat: Number, music: Boolean })
const emit = defineEmits(['complete', 'lights', 'play', 'mute', 'stop'])
const uid = useId()
const storageKey = 'christmas-adventure.village.' + new Date().getFullYear()

const homes = [
  { color: '#cc5264', shade: '#862e51', height: '91%', roof: 'M6 84 100 15 194 84' },
  { color: '#26968d', shade: '#155669', height: '100%', roof: 'M6 84 46 34 100 9 154 34 194 84' },
  { color: '#eb9950', shade: '#b6533d', height: '88%', roof: 'M6 84Q61 75 100 8Q139 75 194 84' },
  { color: '#7775ca', shade: '#403d86', height: '96%', roof: 'M6 84 100 8 194 84' },
].map((house, i) => ({ ...house, days: Array.from({ length: 6 }, (_, j) => i * 6 + j + 1) }))

// Each letter pairs a little keepsake with a wish from the village.
const letters = [
  ['第一片雪', '愿你在忙碌中，也有抬头看雪的时间。', 'snow'],
  ['红莓果酱', '愿今天的小事，甜得刚刚好。', 'heart'],
  ['窗台上的灯', '愿你晚归时，总有一盏灯为你亮着。', 'star'],
  ['热可可', '愿你手里有热饮，心里有暖意。', 'mug'],
  ['雪橇铃', '愿下一次门铃响起，带来好消息。', 'bell'],
  ['松枝花环', '愿挂念的人，都平安抵达。', 'tree'],
  ['蓝色信笺', '愿想念有回音，远方有来信。', 'mail'],
  ['一颗北极星', '愿迷路的夜里，有星光替你指路。', 'star'],
  ['小小暖炉', '愿寒风止于窗外，笑声留在屋里。', 'heart'],
  ['一份慢早餐', '愿明早睡到自然醒，面包还是热的。', 'mug'],
  ['雪地脚印', '愿下一段旅程，有人与你并肩。', 'snow'],
  ['藏在树下的礼物', '愿你悄悄许下的愿望，偷偷成真。', 'gift'],
  ['森林车票', '愿你偶尔绕远路，遇见意外的风景。', 'tree'],
  ['唱诗班的晚钟', '愿熟悉的旋律，唤回一段好时光。', 'bell'],
  ['金色糖纸', '愿平常的日子，也有拆糖果的快乐。', 'gift'],
  ['围巾上的雪花', '愿每场初雪，都有人与你分享。', 'snow'],
  ['两只茶杯', '愿你和老朋友，有聊不完的午后。', 'mug'],
  ['驯鹿邮票', '愿想说很久的话，今天就能寄出。', 'mail'],
  ['树梢的星星', '愿你的好奇心，年年都闪闪发亮。', 'star'],
  ['长青松', '愿你慢慢生长，长成喜欢的样子。', 'tree'],
  ['叮当小铃', '愿每一次启程，都有轻快的脚步。', 'bell'],
  ['一封手写信', '愿有人记得，你随口提过的小心愿。', 'mail'],
  ['丝绒蝴蝶结', '愿你也给努力了一年的自己一份礼物。', 'gift'],
  ['平安夜的拥抱', '愿今夜的团聚，比窗外的星光更久。', 'heart'],
]
const invitation = ['小镇来信', '点几扇窗，小镇会按顺序唱给你听。', 'mail']
const finale = ['万家灯火', '整座小镇为你亮起，祝你圣诞快乐！', 'star']
const stamps = {
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7 M3 18l6-7 M21 18l-6-7',
  star: 'M12 2l2.8 6.6 7.2.8-5.3 4.9L18 22l-6-3.7L6 22l1.3-7.7L2 9.4l7.2-.8Z',
  snow: 'M12 2v20 M9 4l3 3 3-3 M9 20l3-3 3 3 M3 7l18 10 M3 17L21 7 M4 10l3-1-1-4 M18 19l-1-4 3-1 M4 14l3 1-1 4 M18 5l-1 4 3 1',
  mug: 'M4 9h13v6q0 6-6.5 6T4 15z M17 10h1.5a3.5 3.5 0 0 1 0 7H17 M8 6Q6 4 8 2 M13 6q-2-2 0-4',
  bell: 'M5 12Q5 4 12 4T19 12L21 17H3Z M12 2V4 M10 20q2 3 4 0',
  tree: 'M12 2l6 7h-3l5 5h-4l5 5H3l5-5H4l5-5H6Z M12 19v3',
  heart: 'M12 21C-7 9 7-2 12 7 17-2 31 9 12 21Z',
  gift: 'M4 12v9h16v-9 M2 8h20v4H2Z M12 8v13 M12 8C-2 8 8-4 12 8C26 8 16-4 12 8',
}

function readLights() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved)) return saved.filter((n) => Number.isInteger(n) && n > 0 && n <= 24)
  } catch {
    // Storage may be disabled for private browsing.
  }
  return []
}

// The Set keeps the order of first visits. Re-reading a letter never rewrites the tune.
const lit = ref(new Set(readLights()))
const letter = ref(lit.value.size === letters.length ? finale : invitation)
const played = computed(
  () => new Set(props.concert?.score.slice(0, props.beat).map((note) => note.day)),
)
const sounding = computed(() => props.concert?.score[props.beat - 1]?.day)
const songButton = ref()
const stopButton = ref()
const heard = ref(false)
watch(
  () => props.concert,
  (song) => {
    if (song) heard.value = true
    else if (document.activeElement === stopButton.value) {
      nextTick(() => songButton.value?.focus({ preventScroll: true }))
    }
  },
)
let completed = false
onMounted(() => emit('lights', lit.value.size))

function showLetter(day) {
  const previousCount = lit.value.size
  if (day === 'all') {
    for (let n = 1; n <= letters.length; n++) lit.value.add(n)
    letter.value = finale
  } else if (day === 'reset') {
    lit.value.clear()
    letter.value = invitation
  } else {
    lit.value.add(day)
    letter.value = letters[day - 1]
  }
  if (!completed && lit.value.size) {
    completed = true
    emit('complete')
  }
  emit('lights', lit.value.size, day, previousCount)
  try {
    localStorage.setItem(storageKey, JSON.stringify([...lit.value]))
  } catch {
    // The lights still work for this visit.
  }
}
</script>

<template>
  <section class="village" :class="{ paused }" aria-label="圣诞倒数小镇">
    <div class="postcard">
      <div class="night">
        <svg class="landscape" viewBox="0 0 840 420" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <path :id="uid + '-star'" d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9" />
            <g :id="uid + '-pine'">
              <path
                fill="#153660"
                d="M0-130 22-78H14L33-43H21L44-4Q0 5-44-4L-21-43H-33L-14-78H-22Z"
              />
              <path
                fill="#4e7cac"
                d="M0-130 20-80Q4-78-12-71L-5-94ZM14-78 30-46Q8-41-13-37L5-65ZM18-43 42-5Q17-11-15-1L0-21Z"
              />
              <path
                fill="#d1edff"
                d="M0-130 21-79Q4-85-5-80L3-91-21-78ZM-15-78Q0-90 15-78L30-49 8-55 12-49-10-45-4-54-31-44ZM-20-43Q0-52 21-43L41-9 16-19 22-8-12-16-9-23-43-6Z"
              />
            </g>
          </defs>
          <StarGroup :paused="paused">
            <circle
              v-for="n in 84"
              :key="n"
              :cx="(n * 241) % 841"
              :cy="(n * n * 53) % 378"
              :r="0.5 + (n % 3) * 0.45"
              fill="white"
              :opacity="0.42 + (n % 4) * 0.17"
            />
            <use
              v-for="n in 16"
              :key="'spark' + n"
              :href="'#' + uid + '-star'"
              fill="#ffe6a5"
              :transform="`translate(${(n * 149) % 828},${(n * n * 37) % 162})scale(${0.45 + (n % 4) * 0.16})`"
            />
          </StarGroup>
          <path fill="#9784c1" d="M0 179 108 104 204 184 298 126 494 199 711 107 840 171V420H0Z" />
          <path
            fill="#b6c1ed"
            d="M40 151 108 104 204 184 116 137 124 153 91 126ZM590 159 711 107 817 160 729 129 732 150 694 125Z"
          />
          <path fill="#586eaf" d="M0 120 218 235 423 140 570 200 627 175 699 208 840 140V420H0Z" />
          <path fill="#adcdef" d="M0 230Q365 355 840 239V420H0Z" />
          <g v-for="i in 15" :key="'tree' + i" opacity=".72">
            <use
              :href="'#' + uid + '-pine'"
              :transform="`translate(${i * 60 - 64},${260 + (i % 5) * 12})scale(${0.6 + (i % 3) * 0.21})`"
            />
          </g>
          <path fill="#d0eaff" d="M0 367Q178 395 316 363T590 365T840 350V420H0Z" />
          <use :href="'#' + uid + '-pine'" transform="translate(20 397)scale(1.6)" />
          <use :href="'#' + uid + '-pine'" transform="translate(820 405)scale(1.6)" />
        </svg>

        <svg class="garland" viewBox="0 0 420 86" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0-5Q210 106 420-5" fill="none" stroke="#d6a161" stroke-width="1.6" />
          <g
            v-for="n in 13"
            :key="n"
            :transform="`translate(${n * 30} ${(222 * n * (14 - n)) / 196 - 5})`"
          >
            <path stroke="#efbb68" stroke-width="2" d="M0 0v7" />
            <ellipse
              class="bulb"
              :style="{ animationDelay: -n * 0.7 + 's' }"
              cy="9"
              rx="4.2"
              ry="5.8"
              fill="#fff5b0"
            />
          </g>
        </svg>
        <span class="moon" aria-hidden="true" />
        <button
          v-if="lit.size || concert || heard"
          ref="songButton"
          class="window-song"
          type="button"
          :title="concert ? undefined : lit.size ? '按点亮的顺序演奏' : '再听一次铃儿响叮当'"
          @click="concert ? emit('mute') : emit('play', [...lit])"
        >
          <WinterIcon :name="concert && music ? 'mute' : 'music'" />
          {{ concert ? (music ? '静音' : '打开声音') : lit.size ? '听我的旋律' : '再听一遍' }}
        </button>

        <div class="street">
          <div
            v-for="(house, i) in homes"
            :key="house.color"
            class="house"
            :style="{ '--wall': house.color, '--shade': house.shade, '--height': house.height }"
          >
            <svg
              class="cottage"
              viewBox="0 0 200 300"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <g :transform="i % 2 ? 'translate(212 -5)scale(-1 1)' : 'translate(-5 0)'">
                <path fill="var(--shade)" d="M39 23H62V69H39Z" />
                <path fill="var(--wall)" d="M34 18H67V30H34Z" />
                <path fill="#fff" d="M34 23Q26 14 44 12T68 18Q71 25 57 23Z" />
              </g>
              <path fill="var(--shade)" :d="house.roof + 'V300H6Z'" />
              <path
                fill="var(--wall)"
                :d="house.roof + 'V300H6Z'"
                transform="translate(10 7)scale(.9 1)"
              />
              <path
                stroke="var(--shade)"
                stroke-width="19"
                fill="none"
                stroke-linejoin="round"
                :d="house.roof"
              />
              <g stroke-linecap="round" fill="none" stroke-linejoin="round">
                <path stroke="#b1cdf1" stroke-width="15" :d="house.roof" />
                <path
                  stroke="#f7fdff"
                  stroke-width="13"
                  transform="translate(0 -5)"
                  :d="house.roof"
                />
                <path stroke="#f7fdff" stroke-width="5" d="M9 80v14m6-19v12m176-7v15m-6-20v11" />
              </g>
              <circle cx="100" cy="61" r="19" fill="var(--shade)" />
              <circle cx="100" cy="61" r="14" fill="#ffdf89" stroke="#fff1ca" stroke-width="4" />
              <path stroke="var(--shade)" stroke-width="3" d="M86 61h28M100 47v28" />
              <path
                stroke="#ffd796"
                stroke-width="3"
                stroke-dasharray="6 9"
                d="M26 89H174M26 233H174"
              />
              <path
                fill="#23304d"
                stroke="#ffdda0"
                stroke-width="5"
                d="M76 300V266a24 24 0 0 1 48 0V300Z"
              />
              <path fill="#ffca70" d="M82 266a18 18 0 0 1 36 0Z" />
              <circle cx="113" cy="282" r="3" fill="#ffce64" />
              <g v-for="x in [46, 154]" :key="x" :transform="`translate(${x} 260)`">
                <path fill="var(--shade)" d="M-11-6 0-17 11-6V13H-11Z" />
                <path fill="#ffe297" d="M-7-4H7V10H-7Z" />
                <use :href="'#' + uid + '-star'" fill="#fff" transform="translate(0 3)" />
              </g>
              <path
                fill="var(--shade)"
                d="M0 300V282Q19 269 32 283Q49 275 61 292H139Q150 277 171 283Q183 269 200 279V300Z"
              />
              <path
                fill="#ecf9ff"
                d="M0 300V286Q19 273 32 287Q49 279 61 296H139Q150 281 171 287Q183 273 200 283V300Z"
              />
            </svg>
            <div class="windows">
              <button
                v-for="day in house.days"
                :key="day"
                type="button"
                class="pane"
                :data-day="day"
                :class="{
                  'is-lit': !concert && lit.has(day),
                  played: played.has(day),
                  sounding: day === sounding,
                }"
                :aria-label="`${day} 号窗，${concert ? '结束演奏并' : ''}${lit.has(day) ? '重读祝福' : '点亮'}`"
                @click="showLetter(day)"
              >
                <span class="shutter" aria-hidden="true" />
                <span class="number">{{ day }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div v-if="concert" class="snowbank performance">
        <div class="score">
          <h3>{{ concert.title }}</h3>
          <div class="measures" aria-hidden="true">
            <i
              v-for="(note, i) in concert.score"
              :key="note.day"
              :class="{ sung: i < beat, current: i === beat - 1 }"
              :style="{ '--pitch': 1 + 5.5 * Math.log2(note.frequency / 261.625) + 'px' }"
            ></i>
          </div>
        </div>
        <div class="controls">
          <span>{{ beat }} / {{ concert.score.length }}</span>
          <button ref="stopButton" type="button" @click="emit('stop')">结束演奏</button>
        </div>
      </div>
      <div v-else class="snowbank">
        <div aria-live="polite" aria-atomic="true">
          <div :key="letter[0]" class="letter">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              stroke="currentColor"
              fill="none"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path :d="stamps[letter[2]]" />
            </svg>
            <div>
              <h3>{{ letter[0] }}</h3>
              <p>{{ letter[1] }}</p>
            </div>
          </div>
        </div>
        <div class="controls">
          <span
            >已亮 <strong>{{ lit.size }}</strong> / 24</span
          >
          <button type="button" :disabled="lit.size === 24" @click="showLetter('all')">
            全部点亮
          </button>
          <button type="button" :disabled="!lit.size" @click="showLetter('reset')">重置</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.village {
  container-type: size;
  height: 100%;
  width: 100%;
  overflow: auto;
  background: #f4fbff;
  font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.postcard {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  height: 100%;
  min-height: 292px;
}

.night {
  overflow: hidden;
  position: relative;
  background:
    radial-gradient(ellipse 63% 83% at 70% 71%, #fda6b8aa, transparent 80%),
    linear-gradient(170deg, #0e193e 0%, #313c84 35%, #8e8ac9 63%, #dda5d7);
}

.landscape,
.garland,
.cottage {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.garland {
  left: 53%;
  width: 47%;
  height: 18%;
}

.bulb {
  filter: drop-shadow(0 0 5px #ffcf50) drop-shadow(0 0 2px #ffbd32);
  animation: sparkle 3s ease-in-out infinite alternate;
}
.paused .bulb {
  animation-play-state: paused;
}

.moon {
  position: absolute;
  left: 50%;
  top: 6%;
  width: min(5.5cqw, 8cqh);
  transform: translateX(-50%);
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fff4c9;
  box-shadow:
    0 0 0 5px #ffe99512,
    0 0 0 13px #ffe9950f,
    0 0 36px #ffde7980;
}

.street {
  position: absolute;
  inset: 25% 8% 0;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  align-items: end;
  column-gap: 1.2%;
}

.house {
  position: relative;
  height: var(--height);
  filter: drop-shadow(0 5px 5px #27285d44);
}

.windows {
  position: absolute;
  inset: 33% 12% 25%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(2, 1fr);
  gap: 12% 7%;
}

.village button {
  cursor: pointer;
  touch-action: manipulation;
}

.window-song {
  position: absolute;
  z-index: 2;
  top: clamp(8px, 3cqh, 16px);
  right: 3%;
  border: 1px solid #ffe3a78c;
  border-radius: 22px;
  display: flex;
  gap: 5px;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  min-width: 82px;
  padding: 0 12px;
  color: #ffe5a1;
  background: #16234f;
  box-shadow: 0 4px 12px #0e193e36;
  font-weight: 600;
  font-size: clamp(12px, 2.4cqw, 15px);
}
.window-song svg {
  width: 1.2em;
  height: 1.2em;
}

.pane {
  position: relative;
  display: grid;
  place-items: center;
  padding: 0;
  border-radius: 45% 45% 8% 8% / 32% 32% 6% 6%;
  border: clamp(2px, 0.36cqw, 4px) solid #ffedce;
  color: #fff6d6;
  background: linear-gradient(#fff7c4 15%, #ffc058 97%);
  box-shadow: 0 0 0 2px var(--shade);
  transition:
    transform 0.2s,
    box-shadow 0.4s;
  perspective: 140px;
}

.pane::after {
  content: '';
  position: absolute;
  height: 12%;
  left: -17%;
  right: -17%;
  bottom: -10%;
  border-radius: 60% 40% 16% 28%;
  background: #fff;
  box-shadow: 0 2px #bfd5ed;
}

.shutter {
  position: absolute;
  inset: -1px;
  background: linear-gradient(125deg, #30467d 20%, #263766 21% 42%, #212b54 43%);
  border-radius: inherit;
  transform-origin: left center;
  transition:
    transform 0.55s ease,
    opacity 0.4s;
}

.number {
  position: relative;
  font:
    700 clamp(15px, min(3cqw, 5cqh), 26px)/1 Georgia,
    serif;
  transition: color 0.25s;
}

.pane:is(.is-lit, .played) {
  box-shadow:
    0 0 12px 3px #ffc350,
    inset 0 0 4px #ec7b22;
  color: #88370f;
}

:is(.is-lit, .played) .shutter {
  transform: rotateY(-110deg);
  opacity: 0;
}

.pane.sounding {
  z-index: 1;
  box-shadow:
    0 0 9px 4px #fffaca,
    0 0 32px 14px #ffc04d;
  background: #fffad2;
  transform: scale(1.14);
}
.played .shutter {
  transition-duration: 0.16s;
}
.pane:is(.is-lit, .played)::before {
  content: '';
  position: absolute;
  width: 4px;
  height: 4px;
  background: #fff9ac;
  border-radius: 50%;
  pointer-events: none;
  box-shadow:
    -16px 0 white,
    0 -21px #ffcb5e,
    19px -4px #fff9ac,
    -10px 12px #ffd37e,
    9px 14px white;
  animation: burst 0.68s ease-out both;
}

.village button:focus-visible {
  outline: 3px solid #ffb625;
  outline-offset: 4px;
}

.snowbank {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: linear-gradient(white, #ecf8ff);
  padding: clamp(10px, 3.4cqh, 22px) 4%;
  color: #203454;
  position: relative;
}

.snowbank::before {
  content: '';
  position: absolute;
  inset: -13px 0 99% 0;
  background:
    radial-gradient(ellipse 60% 110% at 27% 100%, white 88%, transparent 90%),
    radial-gradient(ellipse 55% 110% at 90% 120%, white 88%, transparent 90%);
  pointer-events: none;
}
.score {
  flex: 1;
  display: grid;
  align-content: center;
  min-height: 50px;
}
.score h3 {
  font-weight: 600;
  line-height: 1.3;
  margin-bottom: 2px;
  letter-spacing: 0.1em;
}
.measures {
  display: flex;
  height: 24px;
  background: repeating-linear-gradient(transparent 0 3px, #c5dae7 3px 4px) 0 1px / 100% 20px
    no-repeat;
}
.measures i {
  position: relative;
  flex: 1;
  max-width: 28px;
  color: #8aa9c1;
}
.measures i::before,
.measures i::after {
  content: '';
  position: absolute;
  background: currentColor;
}
.measures i::before {
  bottom: var(--pitch);
  left: calc(50% - 4px);
  width: 8px;
  height: 5.5px;
  transform: rotate(-24deg);
  border-radius: 50%;
}
.measures i::after {
  bottom: calc(var(--pitch) + 3px);
  left: calc(50% + 2px);
  width: 1.5px;
  height: 9px;
}
.measures .sung {
  color: #14796b;
}
.measures .current {
  color: #c82b45;
  filter: drop-shadow(0 0 3px #f78e4f);
}

.letter {
  display: flex;
  align-items: center;
  min-height: 50px;
  gap: 12px;
  animation: reveal 0.38s ease both;
  line-height: 1.6;
}

.letter svg {
  width: 44px;
  height: 44px;
  padding: 9px;
  flex-shrink: 0;
  box-sizing: border-box;
  color: #fff4ca;
  background: #1a665f;
  border-radius: 50%;
  outline: 1px dashed #1a665f;
  outline-offset: 3px;
}

.letter h3 {
  font-size: 17px;
  font-weight: 700;
  margin: 0;
}

.letter p,
.controls {
  margin: 0;
  font-size: 14px;
}
.letter p {
  text-wrap: balance;
}

.controls {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
}

.controls strong {
  font:
    700 21px Georgia,
    serif;
  color: #b62d47;
}

.controls button {
  font-size: 14px;
  font-weight: 600;
  color: #284568;
  background: #daebf6;
  border-radius: 30px;
  padding: 9px 15px;
  line-height: 1.4;
  transition: transform 0.18s;
}

.controls button:first-of-type {
  background: #bb3549;
  color: white;
}

.controls button:disabled {
  opacity: 0.55;
  cursor: default;
}

@media (hover: hover) {
  .village button:hover:not(:disabled) {
    transform: translateY(-3px);
  }
}

@container (480px <= width < 600px) {
  .street {
    inset-inline: 4%;
  }
  .number {
    font-size: 14px;
  }
  .snowbank {
    padding-inline: 3%;
  }
  .controls {
    gap: 6px;
  }
}

@container (width < 480px) {
  .window-song {
    padding-inline: 8px;
    top: 8px;
  }
  .postcard {
    min-height: 408px;
  }
  .street {
    inset: 14% 6% 0;
    max-width: 80cqh;
    margin-inline: auto;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: 1fr 1fr;
  }
  .garland {
    height: 10%;
  }
  .moon {
    top: 4%;
  }
  .landscape {
    width: 165%;
    left: -32%;
  }
  .night::after {
    content: '';
    position: absolute;
    inset: 54% -12% 0;
    background: linear-gradient(#f4fbff, #c0d6f7 14%, #e6f4ff 72%);
    border-radius: 55% 40% 0 0 / 9% 6% 0 0;
    pointer-events: none;
  }
  .house {
    height: calc(30% + var(--height) * 0.7);
  }
  .house:nth-of-type(n + 3) {
    z-index: 1;
  }
  .number {
    font-size: clamp(14px, 4.6cqw, 17px);
  }
  .snowbank {
    flex-direction: column;
    align-items: stretch;
    padding: 7px 6% 13px;
    gap: 8px;
    z-index: 1;
  }
  .snowbank::before {
    top: -7px;
  }
  .controls span {
    margin-right: auto;
  }
}

@container (width < 635px) {
  .letter p,
  .controls {
    font-size: 13px;
  }
  .letter h3 {
    font-size: 15px;
  }
  .letter svg {
    width: 34px;
    height: 34px;
    padding: 7px;
  }
  .letter,
  .score {
    min-height: 48px;
  }
  .controls button {
    font-size: 13px;
    padding: 8px 14px;
  }
}

/* Reserve the second line when a longer wish wraps, even during the song. */
@container (width < 330px) or (480px <= width < 550px) {
  .letter,
  .score {
    min-height: 66px;
  }
  .snowbank {
    padding-block: 8px;
  }
}

@keyframes sparkle {
  to {
    opacity: 0.55;
  }
}

@keyframes reveal {
  from {
    transform: translateY(5px);
    opacity: 0.3;
  }
}

@keyframes burst {
  from {
    transform: scale(0.2);
  }
  to {
    transform: translateY(-15px) scale(1.7);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pane:is(.is-lit, .played)::before {
    display: none;
  }
  .pane.sounding {
    transform: none;
  }
  .village * {
    animation: none;
    transition: none;
  }
}
</style>
