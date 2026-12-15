<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useId } from 'vue'
import confetti from 'canvas-confetti'
import base from './art/gift-base.webp'
import lid from './art/gift-lid.webp'

const emit = defineEmits(['complete'])
const uid = useId()
const canvas = ref(null)
const taps = ref(0)
const opened = computed(() => taps.value === 3)
const prompts = ['轻敲礼盒三下', '第一颗星亮啦', '最后一下，准备接住！']
const actions = ['敲一敲', '再敲两下', '拆开礼盒', '再拆一盒']
const fortunes = [
  ['冬眠特许证', '明早把闹钟调晚十分钟。\n小熊说，被窝也需要你。'],
  ['驯鹿顺风车', '愿下次出门一路绿灯，\n还能捡到好心情。'],
  ['北极甜点券', '今晚的最后一块小蛋糕，\n圣诞老人特意留给了你。'],
  ['好运加倍签', '接下来碰到的第一件好事，\n只是个开始。'],
  ['雪夜留声机', '随手点开一首老歌，\n和从前的自己打个招呼。'],
  ['雪人拥抱券', '去抱抱你喜欢的人。\n隔着屏幕发一只小熊也算。'],
  ['满格电量签', '今晚先把烦恼放进抽屉，\n睡醒再来领取元气。'],
  ['小精灵休假单', '今天可以放心发会儿呆。\n礼物有精灵们打包。'],
  ['冬日观星票', '下次夜归时抬头看看，\n最亮的那颗星归你。'],
  ['偶遇彩蛋签', '下次散步换条路走，\n或许会遇见一家好吃的店。'],
  ['暖手魔法', '捧起一杯热饮，\n愿这份暖意一直传到心里。'],
  ['勇气小徽章', '想做的事，先试上五分钟。\n第一步就值得庆祝。'],
]
const fortune = shallowRef(null)
let remaining = []
let shoot

onMounted(() => {
  if (canvas.value.getContext('2d')) {
    shoot = confetti.create(canvas.value, { resize: true, disableForReducedMotion: true })
  }
})

onBeforeUnmount(() => shoot?.reset())

function drawFortune() {
  if (!remaining.length) {
    remaining = [...fortunes]
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[remaining[i], remaining[j]] = [remaining[j], remaining[i]]
    }
    // Avoid repeating the last draw when starting another deck.
    if (remaining.at(-1) === fortune.value) remaining.unshift(remaining.pop())
  }
  return remaining.pop()
}

function tap() {
  if (opened.value) {
    shoot?.reset()
    taps.value = 0
    return
  }

  taps.value++
  if (opened.value) {
    if (!fortune.value) emit('complete')
    fortune.value = drawFortune()
  }
  const power = Math.min(1, canvas.value.clientHeight / 530, canvas.value.clientWidth / 650)
  const sparks = {
    origin: { x: 0.5, y: 0.5 },
    shapes: ['star'],
    spread: opened.value ? 112 : 142,
    startVelocity: (opened.value ? 46 : 17) * Math.sqrt(power),
    gravity: 0.78,
    ticks: opened.value ? 126 : 56,
    scalar: opened.value ? 1.12 : 0.85,
    colors: ['#ffe793', '#ffbe37', '#fffad1', '#f89727', '#ffffff'],
  }
  shoot?.({ ...sparks, particleCount: opened.value ? 116 : taps.value * 10 })
  if (opened.value) {
    shoot?.({ ...sparks, particleCount: 68, spread: 225, scalar: 0.62, gravity: 0.52 })
  }
}
</script>

<template>
  <section class="gift-theatre" aria-label="圣诞礼盒抽签" :data-step="taps">
    <div class="rays" aria-hidden="true" />
    <svg width="0" height="0" aria-hidden="true">
      <defs>
        <linearGradient :id="uid + '-foil'" x1="0" y1="0" x2="1" y2=".6">
          <stop stop-color="#d77928" />
          <stop offset=".45" stop-color="#fff0ac" />
          <stop offset="1" stop-color="#e99f42" />
        </linearGradient>
        <g :id="uid + '-star'">
          <path d="M0-15 4-5 14-4 6 3 9 14 0 8-9 14-6 3-14-4-4-5Z" :fill="`url(#${uid}-foil)`" />
          <path
            d="M0-15V0L4-5 14-4 0 0 9 14 0 8V0L-9 14-6 3 0 0-14-4-4-5Z"
            fill="#a44c1d"
            opacity=".42"
          />
        </g>
        <g :id="uid + '-ornaments'">
          <path d="M30-5V70M81-5V32M56-5V115" stroke="#f6c376" fill="none" stroke-width=".8" />
          <g fill="#f8cd88">
            <circle cx="30" cy="47" r="2" />
            <circle cx="30" cy="37" r="1" />
            <circle cx="56" cy="90" r="1.8" />
            <circle cx="56" cy="98" r="2.4" />
            <circle cx="81" cy="18" r="1.6" />
          </g>
          <use :href="'#' + uid + '-star'" transform="translate(30 73)scale(1.25)" />
          <use :href="'#' + uid + '-star'" transform="translate(81 37)scale(.68)" />
          <circle cx="56" cy="122" r="11" :fill="`url(#${uid}-foil)`" />
          <path
            d="M46 119Q56 124 66 119M46 124Q56 129 66 124"
            fill="none"
            stroke="#c44637"
            stroke-width="2"
          />
          <ellipse cx="52" cy="116" rx="2" ry="1.5" fill="white" />
        </g>
      </defs>
    </svg>
    <svg
      v-for="side in [0, 1]"
      :key="side"
      class="ornaments"
      :class="{ right: side }"
      viewBox="0 0 100 150"
      aria-hidden="true"
    >
      <use :href="'#' + uid + '-ornaments'" />
    </svg>
    <div aria-hidden="true" class="stardust">
      <i
        v-for="n in 72"
        :key="n"
        :style="{
          left: ((n * 137) % 101) + '%',
          top: ((n * n * 43) % 103) + '%',
          animationDelay: -n * 0.53 + 's',
        }"
      />
    </div>

    <div class="pedestal" aria-hidden="true" />
    <div v-if="opened" class="sparks" aria-hidden="true">
      <i
        v-for="n in 12"
        :key="n"
        :style="{ left: ((n * 37) % 95) + '%', animationDelay: -n * 0.42 + 's' }"
      />
    </div>
    <div class="package" aria-hidden="true">
      <div class="parcel" :key="taps">
        <img :src="base" class="box" alt="" draggable="false" />
        <div class="halo" />
        <img :src="lid" class="lid" alt="" draggable="false" />
      </div>
    </div>

    <canvas ref="canvas" class="confetti" aria-hidden="true" />
    <div aria-live="polite" aria-atomic="true">
      <div v-if="!opened" class="instructions">
        <h3 :key="taps">{{ prompts[taps] }}</h3>
        <div class="progress" aria-hidden="true">
          <svg v-for="n in 3" :key="n" :class="{ active: taps >= n }" viewBox="0 0 32 32">
            <path
              stroke-linejoin="round"
              stroke-width="1.8"
              d="M16 2 20 12 30 13 22 20 25 30 16 24 7 30 10 20 2 13 12 12Z"
            />
          </svg>
        </div>
      </div>
      <div v-else class="ticket">
        <div class="seal" aria-hidden="true">
          <svg viewBox="-18 -18 36 36"><use :href="'#' + uid + '-star'" /></svg>
        </div>
        <div class="label">圣诞幸运签</div>
        <h3>{{ fortune[0] }}</h3>
        <p>{{ fortune[1] }}</p>
      </div>
    </div>
    <button
      type="button"
      class="tap"
      @click="tap"
      :aria-label="opened ? actions[3] : `${actions[taps]}，已点亮 ${taps} 颗星，共 3 颗`"
    >
      <svg v-if="opened" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
      </svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M10 2V0M5 4 3 2M4 8H1M8 16V7a2 2 0 0 1 4 0v6l1-1a2 2 0 0 1 3 1l2-.2q3 0 3 4l-2 6h-9L4 15a2 2 0 0 1 3-1z"
        />
      </svg>
      {{ actions[taps] }}
    </button>
  </section>
</template>

<style scoped>
.gift-theatre {
  width: 100%;
  height: 100%;
  container-type: size;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  color: #fff1c7;
  text-align: center;
  background:
    radial-gradient(ellipse 46% 55% at 50% 55%, #ffac5366, transparent),
    radial-gradient(ellipse 70% 73% at 50% 45%, #c32b37, #81122a 66%, #480924);
}

.rays {
  position: absolute;
  inset: -45%;
  background: repeating-conic-gradient(#ffd6770f 0 8deg, transparent 8deg 18deg);
  mask-image: radial-gradient(ellipse 38% 30%, black, transparent);
}

.ornaments {
  width: min(23cqw, 33cqh);
  position: absolute;
  top: 0;
  left: 0;
  filter: drop-shadow(0 5px 7px #46040c55);
}

.right {
  left: auto;
  right: 0;
  transform: scaleX(-1);
}

.stardust {
  position: absolute;
  inset: 0;
  mask-image: radial-gradient(ellipse 38% 24% at 50% 6%, transparent 62%, black);
}

.stardust i {
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #ffe7a7;
  animation: glint 2.6s ease-in-out alternate infinite;
}

.stardust i:nth-child(3n),
.sparks i {
  width: min(3cqw, 2.7cqh);
  height: min(4cqw, 3.2cqh);
  clip-path: polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%);
}

.stardust i:nth-child(5n) {
  width: 1.2cqh;
  height: 1.2cqh;
  filter: blur(3px);
}

.instructions {
  position: absolute;
  top: 7%;
  width: 100%;
}

.gift-theatre h3 {
  font:
    700 min(6.3cqw, 6cqh) / 1.4 'Songti SC',
    SimSun,
    serif;
  letter-spacing: 0.06em;
  margin: 0;
}

.instructions h3 {
  text-shadow: 0 2px 3px #4c081d;
  animation: appear 0.36s ease-out;
}

.progress {
  margin-top: 1.5cqh;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.8cqh;
  fill: #8a1928;
  stroke: #fbd284;
}

.progress::before,
.progress::after {
  content: '';
  width: 9cqw;
  height: 1px;
  background: linear-gradient(to right, transparent, #fbd284);
}

.progress::after {
  transform: scaleX(-1);
}
.progress svg {
  width: 4.6cqh;
}

.progress .active {
  fill: #ffdc58;
  stroke: #fff2be;
  filter: drop-shadow(0 0 6px #ffcd60);
  animation: twinkle 0.48s ease-out;
}

.pedestal {
  position: absolute;
  width: min(78cqh, 81cqw);
  height: 10%;
  bottom: 16.5%;
  left: 50%;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(
    ellipse at 50% 40%,
    #500e20 5%,
    #af2138 57%,
    #da534c 67%,
    #ffdd8b 68%
  );
  box-shadow:
    0 3px #ffdf9e,
    0 6px #9d4d28,
    0 7px #db8a43,
    0 3cqh 5cqh #40041298;
}

.sparks {
  position: absolute;
  width: 30cqh;
  bottom: 41%;
  left: 50%;
  transform: translateX(-50%);
}

.sparks i {
  position: absolute;
  background: #ffea98;
  animation: rise 1.6s linear infinite;
}

.package {
  position: absolute;
  width: min(53cqh, 72cqw);
  top: 53%;
  left: 50%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  transition: transform 0.45s;
}

.parcel,
.parcel img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.parcel {
  animation: knock 0.5s ease;
}
.box {
  filter: drop-shadow(0 10px 8px #4c061572);
}
.lid {
  transform-origin: 50% 38%;
}

.halo {
  position: absolute;
  inset: 10% 4% 49%;
  background: radial-gradient(ellipse, #fff4ab, #ffbd47b8 38%, transparent 70%);
  transform: rotate(5deg);
  opacity: 0;
}

[data-step='0'] .parcel {
  animation: float 3.4s ease-in-out infinite;
}
[data-step='1'] .lid {
  transform: translate(-1%, -4%) rotate(-6deg);
}
[data-step='1'] .halo {
  opacity: 0.55;
}
[data-step='2'] .lid {
  transform: translate(4%, -10%) rotate(9deg);
}
[data-step='2'] .halo,
[data-step='3'] .halo {
  opacity: 1;
}
[data-step='3'] .lid {
  animation: fly 0.84s ease-out forwards;
}
[data-step='3'] .package {
  transform: translate(-50%, -26%) scale(0.58);
}

.confetti {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.ticket {
  position: absolute;
  left: 50%;
  top: 11%;
  transform: translateX(-50%);
  box-sizing: border-box;
  width: min(84cqw, 86cqh);
  padding: 6cqh 4cqh 4cqh;
  color: #851632;
  background: linear-gradient(145deg, #fffbea 30%, #ffe8bb);
  border: 2px solid #ffdc89;
  outline: 1px solid #ce943d;
  outline-offset: -9px;
  border-radius: 15px;
  box-shadow: 0 14px 24px #4d0a1966;
  animation: ticket 0.78s 0.15s both cubic-bezier(0.18, 0.87, 0.35, 1.18);
}

.seal {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translate(-50%, -50%);
  background: linear-gradient(45deg, #940c27, #e74144);
  box-shadow: 0 3px #b6853c;
  border: 2px solid #ffe992;
  border-radius: 50%;
  padding: 1cqh;
}

.seal svg {
  width: 7cqh;
  display: block;
}
.label {
  color: #986426;
  font: 600 clamp(12px, 2.5cqh, 15px) / 1.4 sans-serif;
  letter-spacing: 0.3em;
}
.ticket h3 {
  margin: 1.5cqh 0;
  font-size: min(7.3cqw, 6cqh);
}

.ticket p {
  max-width: 19em;
  margin: auto;
  white-space: pre-line;
  color: #642d23;
  font:
    500 clamp(13px, min(3cqh, 5cqw), 18px) / 1.7 'Microsoft YaHei',
    sans-serif;
}

.tap {
  position: absolute;
  bottom: 5%;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 28px;
  height: clamp(34px, 8.6cqh, 50px);
  background: linear-gradient(#ffefb6, #ffc36a);
  color: #792131;
  border-radius: 99px;
  border: 1px solid #fff5c7;
  box-shadow:
    0 3px #bd7031,
    0 6px 12px #3c001c66;
  cursor: pointer;
  touch-action: manipulation;
  white-space: nowrap;
  font-size: clamp(14px, 3cqh, 18px);
  font-weight: 700;
}

/* Keep the package and the caption a single keyboard target. */
.gift-theatre:not([data-step='3']) .tap::before {
  content: '';
  position: absolute;
  bottom: 100%;
  width: min(66cqh, 88cqw);
  height: 62cqh;
}

.tap svg {
  width: 1.25em;
  height: 1.25em;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.tap:focus-visible {
  outline: 3px solid white;
  outline-offset: 6px;
}
.tap:hover {
  filter: brightness(1.08);
}

@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
@keyframes glint {
  from {
    opacity: 0.18;
    transform: scale(0.5);
  }
  to {
    opacity: 0.9;
  }
}
@keyframes twinkle {
  50% {
    transform: scale(1.4) rotate(-12deg);
  }
}
@keyframes rise {
  from {
    transform: scale(0.2);
    opacity: 0;
  }
  45% {
    opacity: 1;
  }
  to {
    transform: translate(1cqh, -16cqh);
    opacity: 0;
  }
}
@keyframes float {
  50% {
    transform: translateY(-3%);
  }
}
@keyframes knock {
  20% {
    transform: scale(0.93) rotate(-5deg);
  }
  45% {
    transform: scale(1.04) rotate(5deg);
  }
  75% {
    transform: rotate(-2deg);
  }
}
@keyframes fly {
  from {
    transform: translate(4%, -10%) rotate(9deg);
  }
  50% {
    opacity: 1;
  }
  to {
    transform: translate(-130%, -170%) rotate(-76deg);
    opacity: 0;
  }
}
@keyframes ticket {
  from {
    transform: translate(-50%, 100%) scale(0.2) rotate(8deg);
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .gift-theatre * {
    animation: none !important;
    transition: none;
  }
  [data-step='3'] .lid,
  .sparks {
    visibility: hidden;
  }
}
</style>
