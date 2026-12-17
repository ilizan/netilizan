<script setup>
import { computed } from 'vue'
import Piece from './Piece.vue'
import { categories, drinkColor } from './recipe.js'

const props = defineProps({
  recipe: { type: Object, required: true },
  phase: String,
  progress: { type: Number, default: 0 },
  bites: { type: Number, default: 0 },
})

const blender = computed(() => props.phase === 'make' || props.phase === 'special')
const color = computed(() => drinkColor(props.recipe, blender.value ? props.progress : 3))
const garnish = computed(() => props.recipe.pieces.findLast(p => categories[0].items.includes(p.name))?.name)
// The liquid rises to meet a piece dropped near the rim.
const surface = computed(() => {
  if (!blender.value) return props.bites === 3 ? 460 : 137 + 99 * props.bites
  const { pieces } = props.recipe
  return Math.min(180 - pieces.length * 8, ...pieces.map(p => p.y - 9)) - 4 * props.progress
})

// Project each piece's circular path onto the front of the tapered jar.
function orbit({ x, y, spot }) {
  const offset = x - 285
  const radius = 138 - .18 * (y - 90)
  const depth = Math.sqrt(radius ** 2 - offset ** 2) * (spot % 2 ? -1 : 1)
  return { '--dx': -offset + 'px', '--dz': depth + 'px' }
}
</script>

<template>
  <svg class="juice-food" viewBox="0 0 600 480" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs>
      <linearGradient id="juice-glass">
        <stop stop-color="#62cdd5" stop-opacity=".82"/><stop offset=".18" stop-color="#d4f9fc" stop-opacity=".83"/>
        <stop offset=".44" stop-color="#fff" stop-opacity=".78"/><stop offset=".8" stop-color="#b4f1fa" stop-opacity=".66"/>
        <stop offset="1" stop-color="#55bbc6" stop-opacity=".81"/>
      </linearGradient>
      <linearGradient id="juice-motor" x2=".1" y2="1">
        <stop stop-color="#b1ffdb"/><stop offset=".53" stop-color="#5ce5c3"/><stop offset="1" stop-color="#20ae9d"/>
      </linearGradient>
      <linearGradient id="juice-gold">
        <stop stop-color="#f19735"/><stop offset=".27" stop-color="#fff9b7"/><stop offset=".64" stop-color="#ffce60"/>
        <stop offset=".86" stop-color="#fba534"/><stop offset="1" stop-color="#fff3b3"/>
      </linearGradient>
      <linearGradient id="juice-tint" x2="0" y2="1">
        <stop stop-color="#fff" stop-opacity=".3"/><stop offset=".44" stop-color="#ffb5b7" stop-opacity="0"/>
        <stop offset="1" stop-color="#da5846" stop-opacity=".28"/>
      </linearGradient>
      <path id="juice-jar" d="M108 56L150 285Q154 318 197 320H372Q410 318 418 285L462 56Z"/>
      <path id="juice-cup" d="M149 115L187 410C193 468 407 468 413 410L451 115Z"/>
      <clipPath id="juice-fill">
        <path v-if="blender" d="M119 53L161 281Q166 306 201 306H371Q403 306 407 281L451 53Z"/>
        <path v-else d="M160 112L198 405C206 447 395 447 402 405L440 112Z"/>
      </clipPath>
      <g id="juice-spark">
        <path d="M0-18Q3-2 14 0Q3 2 0 18Q-3 2-14 0Q-3-2 0-18Z" fill="white"/>
      </g>
    </defs>
    <ellipse cx="300" cy="441" :rx="blender ? 212 : 158" ry="30" fill="#ab362f" opacity=".18"/>

    <g v-if="blender" stroke="#347d88" stroke-width="5">
      <path d="M419 95H493Q564 95 539 166L519 229Q512 258 470 258H401L410 220H464Q482 220 486 204L501 150Q507 133 488 133H410Z"
        fill="url(#juice-motor)"/>
      <path d="M467 107H499Q531 107 531 132" stroke="#eaffdf" stroke-width="8"/>
      <path d="M510 171L500 206Q492 236 465 236H421" stroke="#219f95" stroke-width="9"/>
      <use href="#juice-jar" fill="url(#juice-glass)"/>
      <path d="M109 55Q246 13 444 42Q466 46 462 58Q378 101 115 74L72 49Q67 41 86 43Z" fill="#98e4eb"/>
      <ellipse cx="286" cy="53" rx="165" ry="14" fill="#cef8f6" stroke="none"/>
    </g>
    <g v-else>
      <use href="#juice-cup" fill="url(#juice-glass)" stroke="#3a8b98" stroke-width="5"/>
      <ellipse cx="300" cy="113" rx="151" ry="29" fill="#eaffff" stroke="#4398a7" stroke-width="5"/>
      <path d="M329 409L381 91" opacity=".47" stroke="#f58393" stroke-width="25"/>
      <path d="M329 409L381 91" opacity=".47" stroke="#fff8da" stroke-width="25" stroke-dasharray="12 19"/>
    </g>

    <g clip-path="url(#juice-fill)">
      <g :style="{ transform: 'translateY('+surface+'px)' }" class="liquid">
        <g :class="{ pour: !blender }">
          <rect x="90" width="420" height="316" :fill="color"/>
          <rect x="90" width="420" height="316" fill="url(#juice-tint)"/>
          <ellipse :cx="blender ? 285 : 300" :rx="blender ? 167 : 146" ry="19" :fill="color" stroke="#fffce2" stroke-width="5"/>
          <ellipse :cx="blender ? 285 : 300" rx="153" ry="19" fill="#fff" opacity=".43"/>
          <g v-if="blender && progress" :key="progress" class="swirl" stroke="white">
            <path d="M169 0C239-17 430-10 359 3Q269 13 249 2T295 0" stroke-width="7"/>
            <path d="M140 27Q183 84 371 53M426 40Q406 116 207 129M166 108Q229 169 340 153"
              stroke-width="12" opacity=".67"/>
          </g>
          <circle v-for="i in 20" :key="i" class="bubble" :cx="174 + i * 61 % 238" :cy="14 + i * 43 % 261"
            :r="3+i%7" fill="white" :style="{ animationDelay: -i*.19+'s' }" opacity=".47"/>
        </g>
      </g>

      <g v-if="blender" :key="progress">
        <g v-for="p in recipe.pieces" :key="p.id" :transform="'translate('+p.x+' '+p.y+')'">
          <g :class="{ spin: progress }" :style="progress ? orbit(p) : null">
            <g :transform="'rotate('+p.angle+') scale('+(1 - progress*.32)+')'">
              <g :class="{ drop: !progress }">
                <ellipse cy="25" rx="32" ry="13" fill="#b66d28" opacity=".18"/>
                <Piece :name="p.name" x="-42" y="-42" width="84" height="84"/>
              </g>
            </g>
          </g>
        </g>
      </g>
      <g v-else-if="!bites" class="foam">
        <ellipse v-for="i in 10" :key="i" :cx="140+i*29" :cy="137+i%3*5" rx="27" :ry="11+i%4*3" fill="#fffadf"/>
      </g>
    </g>

    <g v-if="blender">
      <path d="M109 63Q246 88 462 60" stroke="#4499ac" stroke-width="13"/>
      <path d="M109 62Q246 87 462 59" stroke="#e9fffc" stroke-width="7"/>
      <path d="M133 91L150 184M154 205L159 231" stroke="white" stroke-width="13" opacity=".78"/>
      <path d="M442 91L417 223M410 253L407 270" stroke="#edffff" stroke-width="8" opacity=".68"/>
      <path d="M439 116h-31M432 144h-15M426 172h-26M421 200h-15M414 228h-26" stroke="#41788e" stroke-width="6" opacity=".6"/>
      <use href="#juice-spark" x="181" y="118"/>
      <use href="#juice-spark" x="384" y="266"/>
      <g v-if="phase==='special'" class="lid">
        <path d="M227 47L230 28Q234 9 256 9H317Q339 9 341 28L344 47Z" fill="url(#juice-gold)" stroke="#ba6536" stroke-width="5"/>
        <path d="M103 72Q90 41 135 38Q286 18 443 39Q466 42 467 72Q287 93 103 72Z" fill="url(#juice-motor)" stroke="#347d88" stroke-width="5"/>
        <path d="M133 53Q169 48 235 45M259 45h14" stroke="#fffbe3" stroke-width="9"/>
      </g>

      <!-- The three lights on the motor follow the child's taps. -->
      <path d="M151 307H417Q453 307 462 353L478 410Q491 450 433 450H140Q82 450 93 410L108 353Q119 307 151 307Z"
        fill="url(#juice-motor)" stroke="#2a7979" stroke-width="5"/>
      <path d="M102 420Q170 434 283 434Q409 434 470 421Q469 446 430 446H136Q100 446 102 420Z" fill="#269c91"/>
      <rect x="140" y="295" width="290" height="25" rx="12" fill="url(#juice-gold)" stroke="#aa6136" stroke-width="4.5"/>
      <path d="M122 359Q128 334 158 334H178M113 391l2-7" stroke="#f0ffd9" stroke-width="11"/>
      <rect x="328" y="370" width="105" height="34" rx="17" fill="#22777c" stroke="#c6ffda" stroke-width="4"/>
      <circle v-for="i in 3" :key="i" :cx="323 + i*29" cy="387" r="10" :fill="i<=progress ? '#fff16f' : '#3b9c99'"/>
      <g :key="progress" :class="{ ready: phase==='special' && !progress, press: progress }">
        <ellipse cx="244" cy="389" rx="60" ry="50" fill="#278879"/>
        <ellipse cx="244" cy="383" rx="58" ry="51" fill="url(#juice-gold)" stroke="#a96230" stroke-width="4"/>
        <ellipse cx="244" cy="383" rx="46" ry="40" fill="url(#freshRed)" stroke="#a3464b" stroke-width="4"/>
        <path d="M215 370Q219 362 228 359" stroke="#ffe5ce" stroke-width="7"/>
        <g v-if="phase==='make'" fill="#fff8d9">
          <ellipse cx="244" cy="392" rx="18" ry="13"/>
          <ellipse cx="224" cy="378" rx="6" ry="8"/>
          <ellipse cx="244" cy="369" rx="7" ry="9"/>
          <ellipse cx="264" cy="378" rx="6" ry="8"/>
        </g>
        <path v-else d="M238 364Q238 357 245 361L269 378Q275 382 269 388L245 403Q237 407 237 398Z" fill="#fff8d9"/>
      </g>
    </g>

    <g v-else>
      <path d="M379 115L389 45Q390 35 404 35H487" stroke="#ad435b" stroke-width="33"/>
      <path d="M379 115L389 45Q390 35 404 35H487" stroke="#fff4df" stroke-width="25"/>
      <path d="M379 115L389 45Q390 35 404 35H487" stroke="#ff6387" stroke-width="25" stroke-dasharray="14 16" stroke-linecap="butt"/>
      <path d="M147 115C147 154 453 154 453 115" stroke="#498e9c" stroke-width="21"/>
      <path d="M147 115C147 154 453 154 453 115" stroke="#eaffff" stroke-width="12"/>
      <path d="M183 168L196 270M200 301L204 333" stroke="white" stroke-width="15" opacity=".8"/>
      <path d="M421 181L408 282" stroke="#eaffff" stroke-width="9" opacity=".72"/>
      <g class="garnish">
        <Piece name="mintLeaf" x="142" y="12" width="103" height="103"/>
        <Piece :name="garnish || 'orange'" x="72" y="30" width="161" height="161"/>
      </g>
      <g transform="translate(300 271)">
        <path d="M-49-11V0M49-11V0" stroke="#542938" stroke-width="16"/>
        <path d="M-73 15h13M60 15h13" stroke="#fe7993" stroke-width="13"/>
        <path d="M-20 5Q-11 20 0 8Q10 20 20 5" stroke="#763934" stroke-width="7"/>
      </g>
      <use href="#juice-spark" x="379" y="211"/><use href="#juice-spark" x="244" y="372"/>
    </g>
  </svg>
</template>

<style scoped>
.juice-food { display: block; width: 100%; }
.liquid { transition: transform .44s ease-in-out; }
.liquid rect, .liquid ellipse { transition: fill .45s; }
.bubble { animation: rise 2.7s ease-in infinite; }
.drop { animation: drop .52s cubic-bezier(.32,1.55,.58,1) both; }
.lid { animation: close .36s cubic-bezier(.23,1.45,.7,1); }
.ready, .press { transform-origin: 244px 383px; }
.ready { animation: invite 1.25s ease-in-out infinite; }
.press { animation: press .4s ease-in-out; }
.swirl { animation: whirl .48s linear 3; }
.spin { animation: spin .68s linear 2; }
.pour { animation: fill-up .54s cubic-bezier(.24,1.32,.7,1); }
.foam, .garnish { animation: drop .43s .3s ease-out backwards; transform-origin: 163px 100px; }
@keyframes rise { from { transform: translateY(18px); opacity: 0; } 55% { opacity: .8; } to { transform: translateY(-8px); opacity: 0; } }
@keyframes drop { from { transform: translateY(-111px) scale(.65); opacity: 0; } }
@keyframes close { from { transform: translateY(-80px); } }
@keyframes invite { 50% { transform: scale(1.1); } }
@keyframes press { 35% { transform: scale(.8) translateY(8px); } }
@keyframes whirl {
  from { stroke-dasharray: 110 40; stroke-dashoffset: 150; }
  to { stroke-dasharray: 110 40; stroke-dashoffset: 0; }
}
@keyframes spin {
  from { transform: translate(0,0) rotate(0); }
  25% { transform: translate(calc(var(--dx) - var(--dz)), calc(-.16 * (var(--dx) + var(--dz)))) rotate(90deg); }
  50% { transform: translate(calc(var(--dx) * 2), calc(-.32 * var(--dz))) rotate(180deg); }
  75% { transform: translate(calc(var(--dx) + var(--dz)), calc(.16 * (var(--dx) - var(--dz)))) rotate(270deg); }
  to { transform: translate(0,0) rotate(360deg); }
}
@keyframes fill-up { from { transform: translateY(329px); } }
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
</style>
