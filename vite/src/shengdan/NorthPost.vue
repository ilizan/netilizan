<script setup>
import { onBeforeUnmount, reactive, ref, useId } from 'vue'

const emit = defineEmits(['complete'])
const sprigId = useId()
const stage = ref('sealed')
const letter = ref({
  to: '远方的朋友',
  wish: '今晚，北极下了今年最大的一场雪。\n我挑了最美的一片，夹在信里送你。',
  from: '北极邮差',
})
const draft = reactive({ ...letter.value })
const picture = ref('')
let timer

function unseal() {
  if (stage.value !== 'sealed') return
  stage.value = 'opening'
  picture.value = drawCard(letter.value)
  const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  timer = window.setTimeout(
    () => {
      stage.value = 'reading'
      emit('complete')
    },
    instant ? 0 : 1440,
  )
}

onBeforeUnmount(() => window.clearTimeout(timer))

function edit() {
  Object.assign(draft, letter.value)
  stage.value = 'editing'
}

function generate() {
  letter.value = { to: draft.to, wish: draft.wish, from: draft.from }
  picture.value = drawCard(letter.value)
  stage.value = 'reading'
}

// 一张图同时用于屏幕预览和保存，保证换行、字体和插画的位置一致。
function drawCard({ to, wish, from }) {
  const canvas = document.createElement('canvas')
  canvas.width = 1440
  canvas.height = 1240
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  const fill = (path, color) => {
    ctx.fillStyle = color
    ctx.fill(new Path2D(path))
  }
  const dot = (x, y, radius, color) => {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
  const label = (text, x, y, font, color, align = 'left') => {
    ctx.font = font
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(text, x, y, 572)
  }
  const gold = '#c69a54'
  const cream = '#fff4db'
  const ink = '#23463e'
  const red = '#a22c2c'
  ctx.fillStyle = cream
  ctx.fillRect(0, 0, 720, 620)
  ctx.strokeStyle = gold
  ctx.lineWidth = 2
  ctx.strokeRect(15, 15, 690, 590)
  ctx.strokeRect(21, 21, 678, 578)

  // 从远到近画星空、远山、松林和小屋，最后铺一层近景雪。
  ctx.save()
  ctx.beginPath()
  ctx.rect(28, 28, 664, 253)
  ctx.clip()
  const sky = ctx.createLinearGradient(0, 30, 0, 255)
  sky.addColorStop(0, '#0e3040')
  sky.addColorStop(0.68, '#367076')
  sky.addColorStop(1, '#ffd195')
  ctx.fillStyle = sky
  ctx.fillRect(28, 28, 664, 253)
  ctx.shadowColor = '#ffe2a1'
  ctx.shadowBlur = 54
  dot(617, 86, 26, '#ffe9af')
  ctx.shadowBlur = 0
  for (let i = 1; i < 128; i++) {
    dot(28 + ((i * 107) % 664), 28 + ((i * i * 37) % 169), 0.7 + (i % 4) / 3, '#fffaedbf')
  }
  label('Merry Christmas', 350, 108, 'italic bold 47px Georgia, serif', cream, 'center')
  fill('M102 58L105 73L118 76L105 79L102 94L99 79L86 76L99 73Z', '#ffe9af')
  fill('M20 198L152 143L274 199L412 150L530 188L705 132V280H20Z', '#649192')
  fill('M20 163Q220 174 374 216Q502 179 705 178V280H20Z', '#b9d1c9')
  function fir(x, y, h, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(h / 100, h / 100)
    fill('M0 -100L-17 -59L-9 -62L-26 -29L-15 -33L-35 0H35L15 -33L26 -29L9 -62L17 -59Z', color)
    fill('M0 -100L-15 -64L-5 -74L0 -69L5 -78L12 -72Z', '#e6f1df')
    ctx.restore()
  }
  for (let i = 0; i < 30; i++) fir(27 + i * 23, 227, 35 + ((i * 17) % 35), '#315858')
  fill('M20 225Q172 188 310 221T705 201V286H20Z', '#e5f1e7')
  fir(394, 225, 82, '#1d4942')
  fir(584, 235, 90, '#174339')
  fill('M436 228V185L478 151L520 185V228Z', '#a44634')
  fill('M520 185H563V228H520Z M520 143H532V167H520Z', '#672f28')
  fill('M423 188L477 141H531L574 188H518L477 154L437 188Z', '#fff7e9')
  fill('M468 228V196H486V228Z', '#612e24')
  ctx.shadowBlur = 15
  ctx.fillStyle = '#ffce79'
  for (const x of [447, 497, 534]) ctx.fillRect(x, 198, 12, 14)
  dot(477, 179, 6, '#ffcf7b')
  ctx.shadowBlur = 0
  fir(46, 257, 146, '#0f3835')
  fir(119, 249, 116, '#17473f')
  fir(192, 249, 77, '#225149')
  fir(648, 262, 123, '#113b37')
  ctx.shadowBlur = 10
  for (const [x, y] of [
    [108, 180],
    [125, 174],
    [114, 209],
    [133, 205],
    [95, 212],
    [145, 230],
  ]) {
    dot(x, y, 3, '#ffbe64')
  }
  ctx.shadowBlur = 0
  fill('M20 247Q145 208 313 244T708 223V290H20Z', cream)
  ctx.restore()

  const face = '"Kaiti SC", KaiTi, "Songti SC", SimSun, serif'
  label('亲爱的' + to + '，', 72, 321, 'bold 34px ' + face, red)
  // 最多 48 字，最多三行。尽量保留手动换行，避免连续空行挤掉落款。
  ctx.font = '33px ' + face
  const lines = ['']
  for (const char of wish.replace(/\n+/g, '\n')) {
    const last = lines.length - 1
    if (char === '\n' || ctx.measureText(lines[last] + char).width > 572) {
      lines.push(char === '\n' ? '' : char)
    } else {
      lines[last] += char
    }
  }
  const rows = lines.length > 3 ? wish.replace(/\n+/g, ' ').match(/.{1,17}/gu) : lines
  rows.forEach((line, i) => label(line, 72, 378 + 44 * i, '33px ' + face, ink))
  label('— ' + from, 650, 530, 'bold 32px ' + face, red, 'right')
  label(
    '✦   N O R T H   P O L E   P O S T   •   2 5   D E C   ✦',
    360,
    576,
    'bold 16px Georgia, serif',
    gold,
    'center',
  )
  return canvas.toDataURL('image/png')
}
</script>

<template>
  <section class="post" aria-label="北极邮局">
    <svg class="boughs" aria-hidden="true">
      <defs>
        <symbol :id="sprigId" viewBox="0 0 240 165">
          <g stroke-linecap="round">
            <g v-for="angle in [-28, 1, 33]" :key="angle" :transform="'rotate(' + angle + ' 0 40)'">
              <path d="M-10 36Q66 46 187 61" fill="none" stroke="#8c6137" stroke-width="5" />
              <g v-for="n in 22" :key="n" :transform="'translate(' + n * 8 + ' ' + (37 + n) + ')'">
                <path d="M0 0L33 -20M0 0L23 24" stroke="#2a684b" stroke-width="4" />
                <path
                  d="M4 1L34 -9M4 1L26 19"
                  :stroke="n % 3 ? '#599058' : '#8fa459'"
                  stroke-width="2"
                />
              </g>
            </g>
            <g transform="translate(72 58)">
              <g v-for="angle in [-16, 44, 99]" :key="angle" :transform="'rotate(' + angle + ')'">
                <path
                  d="M0 0Q20 -3 21 -21Q38 -13 45 -25Q60 -10 86 0Q60 9 53 18Q36 12 25 23Q15 8 0 0"
                  fill="#2e7856"
                  stroke="#93ac63"
                />
                <path d="M0 0Q39 -2 78 0" fill="none" stroke="#cfbc6c" />
              </g>
              <g
                v-for="offset in ['-9 -9', '10 -4', '-3 11']"
                :key="offset"
                :transform="'translate(' + offset + ')'"
              >
                <circle r="10" fill="#bc2623" stroke="#731815" stroke-width="2" />
                <circle cx="-3" cy="-4" r="3" fill="#ff9880" />
              </g>
            </g>
          </g>
        </symbol>
      </defs>
      <use :href="'#' + sprigId" />
    </svg>
    <svg class="boughs lower" aria-hidden="true"><use :href="'#' + sprigId" /></svg>
    <div class="workspace">
      <button
        v-if="stage === 'sealed' || stage === 'opening'"
        type="button"
        class="dispatch"
        :class="{ opening: stage === 'opening' }"
        aria-label="拆开北极来信"
        @click="unseal"
      >
        <span class="envelope" aria-hidden="true">
          <span class="insert"><img v-if="picture" :src="picture" alt="" /></span>
          <span class="pocket"></span>
          <span class="fold"></span>
          <span class="lid">
            <span class="postmark">✦ &nbsp; NORTH POLE POST &nbsp; ✦</span>
            <span class="seal">
              <svg
                viewBox="0 0 60 60"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
              >
                <circle cx="30" cy="30" r="26" stroke-width="1" />
                <path
                  v-for="i in 6"
                  :key="i"
                  :transform="'rotate(' + i * 60 + ' 30 30)'"
                  d="M30 30V10M24 15L30 21L36 15"
                />
              </svg>
            </span>
          </span>
          <span class="addressee">致，远方的朋友</span>
        </span>
        <span class="hint">轻触火漆，拆开来信</span>
      </button>

      <div v-else-if="stage === 'reading'" class="reading">
        <img
          :src="picture"
          :alt="'亲爱的' + letter.to + '，' + letter.wish + '。来自' + letter.from"
        />
        <div class="actions">
          <button type="button" class="secondary" @click="edit">写一张贺卡</button>
          <a class="primary" :href="picture" download="北极邮局-圣诞贺卡.png">保存图片</a>
        </div>
      </div>

      <form v-else class="paper" @submit.prevent="generate">
        <p>✦ &nbsp; 写一张圣诞贺卡 &nbsp; ✦</p>
        <label>收信人<input v-model.trim="draft.to" type="text" required maxlength="12" /></label>
        <label>
          <span
            >祝福语 <small>{{ draft.wish.length }} / 48</small></span
          >
          <textarea v-model.trim="draft.wish" required maxlength="48" rows="3" />
        </label>
        <label>落款<input v-model.trim="draft.from" type="text" required maxlength="12" /></label>
        <div class="actions">
          <button type="button" class="secondary" @click="stage = 'reading'">返回</button>
          <button type="submit" class="primary" :disabled="!draft.to || !draft.wish || !draft.from">
            生成贺卡
          </button>
        </div>
      </form>
    </div>
  </section>
</template>

<style scoped>
.post {
  width: 100%;
  height: 100%;
  position: relative;
  isolation: isolate;
  container-type: size;
  overflow: hidden;
  background-color: #184335;
  background-image:
    radial-gradient(ellipse at center, #5c896655, #00231673),
    repeating-linear-gradient(
      90deg,
      #ebbf6426 0 1px,
      transparent 1px 4px,
      #ebbf6414 4px 5px,
      transparent 5px 76px
    ),
    repeating-linear-gradient(
      #ebbf6426 0 1px,
      transparent 1px 4px,
      #ebbf6414 4px 5px,
      transparent 5px 76px
    ),
    repeating-linear-gradient(
      90deg,
      transparent 0 22px,
      #052b274d 22px 58px,
      transparent 58px 76px
    ),
    repeating-linear-gradient(transparent 0 22px, #052b274d 22px 58px, transparent 58px 76px);
  font-family: 'Microsoft YaHei', 'PingFang SC', sans-serif;
  color: #fff3d2;
}
.post *,
.post *::before,
.post *::after {
  box-sizing: border-box;
}
.post button,
.post a {
  cursor: pointer;
  color: inherit;
  font: inherit;
  text-decoration: none;
}
.post button:focus-visible,
.post a:focus-visible {
  outline: 3px solid #f3bd61;
  outline-offset: 4px;
}
.boughs {
  width: min(48cqw, 46cqh);
  height: auto;
  aspect-ratio: 240 / 165;
  position: absolute;
  top: -2%;
  left: -3%;
  transform: rotate(8deg);
  filter: drop-shadow(4px 9px 4px #00160c73);
  pointer-events: none;
  z-index: -1;
}
.lower {
  inset: auto -3% -2% auto;
  transform: rotate(188deg);
}
.workspace {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 12px;
}
.post .dispatch {
  display: grid;
  justify-items: center;
  width: min(86cqw, calc(158cqh - 150px), 500px);
  min-width: 180px;
  gap: clamp(20px, 6cqh, 42px);
  border: 0;
  background: none;
  padding: 0;
  perspective: 1200px;
}
.envelope {
  position: relative;
  width: 100%;
  aspect-ratio: 1.68;
  border-radius: 5px;
  background: #af3c2e;
  box-shadow: 0 20px 36px #00150fa1;
  transform: rotate(-4deg);
  transition: transform 0.4s;
  container-type: inline-size;
  --stripe: repeating-linear-gradient(135deg, #b52a2b 0 3cqw, #fff2ce 3cqw 6cqw);
}
.dispatch:hover .envelope {
  transform: rotate(-2deg) translateY(-5px);
}
.insert,
.pocket,
.fold,
.lid,
.lid::before,
.pocket::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
}
.insert {
  inset: 4%;
  background: #fff3d6;
}
.insert img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}
.pocket {
  clip-path: polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%);
  background: var(--stripe);
}
.pocket::after {
  content: '';
  inset: 2cqw;
  background: linear-gradient(130deg, #e5c79d, #fff3db 70%);
}
.fold {
  inset: 0 2cqw 2cqw;
  clip-path: polygon(0 100%, 50% 40%, 100% 100%);
  background: linear-gradient(#c79969 20%, #f4dfb9 62%, #fff0ce);
}
.lid {
  transform-origin: center top;
  filter: drop-shadow(0 4px 3px #6c3b2438);
}
.lid::before {
  content: '';
  clip-path: polygon(0 0, 100% 0, 53% 58%, 50% 59%, 47% 58%);
  background:
    linear-gradient(#fff2d4, #f1d9ac) center bottom / 100% calc(100% - 2cqw) no-repeat,
    var(--stripe);
}
.postmark,
.addressee {
  position: absolute;
  left: 0;
  width: 100%;
  text-align: center;
}
.postmark {
  top: 14%;
  color: #a54531;
  font:
    bold 3.1cqw Georgia,
    serif;
  letter-spacing: 0.3cqw;
}
.addressee {
  bottom: 12%;
  color: #583723;
  font:
    4.5cqw KaiTi,
    serif;
  letter-spacing: 0.35cqw;
}
.seal {
  position: absolute;
  top: 53%;
  left: 50%;
  translate: -50% -50%;
  display: grid;
  place-items: center;
  width: 20%;
  aspect-ratio: 1;
  border-radius: 51% 42% 48% 45%;
  background: radial-gradient(
    circle at 42% 30%,
    #d83c32 18%,
    #981019 59%,
    #6b0810 62%,
    #c02721 65%,
    #7d090d 76%
  );
  box-shadow:
    inset 1px 2px 4px #ff9384,
    0 4px 0 #750d10,
    0 7px 7px #6436207a;
  color: #ffcf81;
  transition: scale 0.24s ease;
}
.dispatch:hover .seal {
  scale: 1.06;
}
.seal svg {
  width: 80%;
  filter: drop-shadow(1px 1px #720b02);
}
.hint {
  font-size: clamp(14px, 3cqh, 18px);
  letter-spacing: 0.16em;
  text-shadow: 0 2px 3px #001b10;
}
.opening .lid {
  animation: unfold 0.7s both;
}
.opening .seal,
.opening .postmark {
  opacity: 0;
  transition: opacity 0.2s;
}
.opening .insert {
  z-index: 1;
  animation: extract 0.7s 0.65s both;
}
.opening .pocket,
.opening .fold,
.opening .addressee {
  z-index: 2;
}
.opening .envelope {
  animation: release 1.44s both;
}
.opening .hint {
  opacity: 0;
}
@keyframes unfold {
  0% {
    transform: perspective(1000px) rotateX(0);
    z-index: 3;
  }
  49% {
    z-index: 3;
  }
  50% {
    z-index: 0;
  }
  100% {
    transform: perspective(1000px) rotateX(180deg);
    z-index: 0;
  }
}
@keyframes release {
  0% {
    transform: rotate(-4deg);
  }
  45% {
    transform: translateY(18%);
  }
  85% {
    opacity: 1;
    transform: translateY(47%);
  }
  100% {
    opacity: 0;
    transform: translateY(61%);
  }
}
@keyframes extract {
  to {
    transform: translateY(-112%);
  }
}
.reading {
  display: grid;
  justify-items: center;
  gap: 15px;
  animation: arrive 0.42s ease-out;
}
@keyframes arrive {
  from {
    opacity: 0;
    transform: translateY(-28px) scale(0.92);
  }
}
.reading img {
  display: block;
  width: min(91cqw, max(245px, calc(116cqh - 106px)), 560px);
  box-shadow: 0 10px 24px #00120cb0;
}
.actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}
.post .primary,
.post .secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 43px;
  min-width: 98px;
  padding: 8px clamp(14px, 4cqw, 25px);
  border: 1px solid #e7bd76;
  border-radius: 24px;
  color: #fff3d2;
  background: #af3029;
  font-size: 15px;
  font-weight: bold;
  box-shadow: 0 4px 6px #001e152e;
}
.post .secondary {
  background: #154936;
}
.post .actions > :hover {
  filter: brightness(1.18);
}
.post button:disabled {
  opacity: 0.5;
  cursor: default;
}
.paper {
  width: min(91cqw, 440px);
  display: grid;
  padding: clamp(17px, 4cqh, 32px);
  gap: clamp(10px, 2.5cqh, 18px);
  color: #244537;
  background: #fff3d6;
  outline: 1px solid #bd955a;
  outline-offset: -7px;
  box-shadow: 0 10px 24px #00120cb0;
}
.paper p {
  color: #a22c2c;
  font:
    bold 20px KaiTi,
    serif;
  margin: 0;
  text-align: center;
}
.paper label {
  display: grid;
  gap: 4px;
  font-size: 14px;
  font-weight: bold;
}
.paper small {
  float: right;
}
.paper input,
.paper textarea {
  width: 100%;
  background: #fffaf0;
  border: 1px solid #ceb991;
  border-radius: 4px;
  padding: 7px 10px;
  color: #2e352a;
  font:
    16px/1.5 'Microsoft YaHei',
    sans-serif;
  resize: none;
  outline-color: #24694f;
}
@media (prefers-reduced-motion: reduce) {
  .post * {
    transition: none !important;
    animation: none !important;
  }
}
</style>
