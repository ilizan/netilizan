<script setup>
import { computed, useId } from 'vue'
import { sauces } from './recipe'
import Piece from './Piece.vue'
import Oven from './Oven.vue'

const props = defineProps({
  recipe: { type: Object, required: true },
  phase: { type: String, required: true },
  bites: { type: Number, default: 0 },
  progress: { type: Number, default: 0 },
})

const sauce = computed(() => sauces[props.recipe.base])
const clipId = 'pz-leftovers-' + useId()
const inOven = computed(() => props.phase === 'special' && props.progress < 3)
const hot = computed(() => props.progress >= 2 || props.phase === 'feed')
const layers = computed(() => [...props.recipe.pieces].sort((a, b) => a.y - b.y))

// Rotations are in the flat circle, before the perspective transform.
const blisters = Array.from({ length: 20 }, (_, i) => (i * 18 + 6))
const mozzarella = [[-70,-106], [52,-141], [142,-82], [182,30], [106,116],
  [-15,145], [-123,97], [-171,-9], [27,-34], [-49,38], [56,55]]
const basil = [[-156,-73,12], [86,-89,85], [173,80,-40], [-40,106,150], [-110,16,-105]]
</script>

<template>
  <svg class="dish" viewBox="0 0 600 480" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="pz-board" x2=".3" y2="1">
        <stop stop-color="#ffe19a"/><stop offset=".6" stop-color="#ffa35d"/><stop offset="1" stop-color="#ffcd82"/>
      </linearGradient>
      <linearGradient id="pz-board-side">
        <stop stop-color="#a74325"/><stop offset=".27" stop-color="#de7640"/>
        <stop offset=".68" stop-color="#b9582b"/><stop offset="1" stop-color="#9b3920"/>
      </linearGradient>
      <radialGradient id="pz-dough" cy=".45" r=".55">
        <stop offset=".63" stop-color="#ec7b29"/><stop offset=".8" stop-color="#ffaf3d"/>
        <stop offset=".89" stop-color="#ffdf72"/><stop offset="1" stop-color="#ee8a28"/>
      </radialGradient>
      <linearGradient id="pz-crust" x2="0" y2="1">
        <stop stop-color="#d65522"/><stop offset=".67" stop-color="#f89a29"/>
        <stop offset=".91" stop-color="#ffbe42"/><stop offset="1" stop-color="#e27421"/>
      </linearGradient>
      <radialGradient id="pz-sauce" cy=".4" r=".6">
        <stop :stop-color="sauce[0]"/><stop offset=".63" :stop-color="sauce[1]"/><stop offset="1" :stop-color="sauce[2]"/>
      </radialGradient>
      <radialGradient id="pz-melt" cx=".3" cy=".25" r=".82">
        <stop stop-color="#fffde0"/><stop offset=".63" stop-color="#ffef94"/><stop offset="1" :stop-color="hot ? '#ffab2b' : '#ffdc6a'"/>
      </radialGradient>
      <g id="pz-leaf">
        <path d="M0 0Q-44-5-42-41Q-1-48 0 0Q2-36 38-31Q35-2 0 0Z" stroke="#347427" stroke-width="3" fill="#6fc442"/>
        <path d="M-5-6L-30-32M6-6L29-24" stroke="#ddfc88" stroke-width="4"/>
      </g>
      <clipPath :id="clipId">
        <path v-if="bites === 1" d="M-50-50H650V352L300 215L-50 352Z"/>
        <path v-else d="M-50-50H300V215L-50 352Z"/>
      </clipPath>
      <g id="pz-cut">
        <path d="M300 215L83 300Q77 325 97 330L300 251Z" fill="#ffd78a" stroke="#b4582b" stroke-width="4"/>
        <path d="M300 215L116 287L117 302L300 230Z" :fill="sauce[1]"/>
        <path d="M300 215L116 287L126 291Q141 283 141 299Q148 338 155 294Q154 277 170 273L220 253Q234 243 234 262Q242 288 248 249Q248 240 257 238L300 223Z"
          fill="#ffec76" stroke="#ffb634" stroke-width="2"/>
      </g>
    </defs>

    <ellipse cx="300" cy="361" rx="277" ry="108" fill="#783319" opacity=".24"/>
    <Oven v-if="inOven" :heat="progress"/>
    <g v-else>
      <path d="M14 238V265A286 196 0 0 0 586 265V238Z" fill="url(#pz-board-side)" stroke="#833f27" stroke-width="5"/>
      <ellipse cx="300" cy="239" rx="286" ry="197" fill="url(#pz-board)" stroke="#94391d" stroke-width="5"/>
      <ellipse cx="300" cy="238" rx="276" ry="187" fill="none" stroke="#ffe7a0" stroke-width="5"/>
      <ellipse cx="300" cy="239" rx="266" ry="178" fill="#f4a058" stroke="#cf713d" stroke-width="4"/>
      <path d="M52 237Q236 212 494 236M66 259Q310 241 548 262M74 166Q223 139 360 162M230 295Q325 270 540 301M248 90L454 101M136 344Q280 312 431 331M233 381Q291 367 389 379"
        stroke="#c77539" stroke-width="5" fill="none" opacity=".46"/>
      <path d="M48 204Q237 171 493 203M193 320Q271 301 337 308M220 109L349 114M251 392H339"
        stroke="#ffdf8e" opacity=".64" stroke-width="6" fill="none"/>
    </g>

    <g v-if="bites < 3" class="pizza" :class="{ baking: inOven }">
      <g :clip-path="bites ? 'url(#' + clipId + ')' : null">
        <ellipse cx="300" cy="251" rx="253" ry="165" fill="#963516" opacity=".49"/>
        <path d="M48 215V238A252 172 0 0 0 552 238V215Z" fill="url(#pz-crust)" stroke="#a84719" stroke-width="5"/>
        <ellipse cx="300" cy="215" rx="252" ry="171" fill="url(#pz-dough)" stroke="#c35b1f" stroke-width="5"/>

        <g transform="translate(300 215) scale(1 .68)">
          <g v-for="(angle, i) in blisters" :key="angle" :transform="'rotate(' + angle + ')'">
            <ellipse cy="-235" :rx="13 + i%3*4" :ry="6 + i%4" :fill="hot ? '#b64b20' : '#ed942e'" :opacity="i%3 === 0 ? .89 : .53"/>
            <path d="M-24-238Q-17-247-3-245M10-244L14-243" stroke="#fff0ac" stroke-width="6" fill="none"/>
            <circle cx="27" cy="-231" :r="i%4+2" :fill="hot ? '#9b391c' : '#cf6626'"/>
          </g>
          <circle r="221" fill="#ffdf69" stroke="#dc7129" stroke-width="5"/>
          <g :key="recipe.base" class="spread">
            <path d="M-206 32Q-228-24-194-73Q-179-134-126-157Q-70-221-14-199Q19-216 69-193Q118-191 149-142Q197-131 203-65Q232-29 204 26Q218 67 163 127Q140 171 85 181Q51 216-22 197Q-81 211-116 169Q-175 165-185 98Q-217 75-206 32Z"
              fill="url(#pz-sauce)" :stroke="sauce[2]" stroke-width="4"/>
            <path d="M-185 56Q-225-87-94-142M69-172Q145-168 179-62M184 56Q146 159 39 172M-28 171L-62 162M-101 96Q-124 81-127 54"
              stroke="#fff8be" stroke-width="11" fill="none" opacity=".43"/>
          </g>
          <g v-for="([x,y],i) in mozzarella" :key="i" :transform="'translate(' + x + ' ' + y + ') rotate(' + i*47 + ')'">
            <g :class="{ melted: hot }" class="cheese">
              <path d="M-30 2Q-32-23-13-23Q-5-41 13-26Q37-27 31-7Q49 8 25 20Q10 37-10 26Q-38 31-30 2"
                fill="url(#pz-melt)" stroke="#ffbc53" stroke-width="2"/>
              <path d="M-17-5Q-17-14-5-15" stroke="#ffffed" stroke-width="6" fill="none"/>
              <path v-if="hot" d="M10-14l3 2M18 5l-6 3M-15 9l1 1" stroke="#ea7e28" stroke-width="6"/>
            </g>
          </g>
          <g v-for="([x,y,a], i) in basil" :key="i" :transform="'translate(' + x + ' ' + y + ') rotate(' + a + ')'">
            <use href="#pz-leaf"/>
          </g>
        </g>
        <g v-for="piece in layers" :key="piece.id" :transform="'translate(' + piece.x + ' ' + piece.y + ')'">
          <g class="drop">
            <ellipse rx="36" ry="23" cy="7" opacity=".32" fill="#95291c"/>
            <g :transform="'scale(1 .79) rotate(' + piece.angle + ')'">
              <Piece :name="piece.name" x="-47" y="-47" width="94" height="94" />
            </g>
          </g>
        </g>
        <path v-if="phase === 'feed' && !bites" d="M300 44V215L82 301M300 215L518 301"
          stroke="#8d361d" opacity=".72" stroke-width="5" fill="none"/>
      </g>
      <g v-if="bites">
        <use href="#pz-cut"/>
        <use v-if="bites === 1" href="#pz-cut" transform="translate(600 0) scale(-1 1)"/>
        <path v-if="bites === 1" class="stretch" d="M146 282Q168 365 242 344L360 318Q419 306 452 282Q398 333 346 334L240 350Q170 372 146 282Z"
          fill="#ffea68" stroke="#fba92f" stroke-width="3"/>
      </g>
      <g v-if="hot && !bites" stroke="#fffde3" fill="none" stroke-width="9">
        <path v-for="i in 3" :key="i" :d="'M' + (i*80+140) + ' 121q-25-25 0-45q25-19 4-39'"
          class="steam" :style="{ animationDelay: i * -.4 + 's' }"/>
      </g>
    </g>
    <g v-else>
      <circle v-for="i in 14" :key="i" :cx="135+i*81%345" :cy="145+i*i*12%180" :r="i%4+3" fill="#c76628"/>
      <use href="#pz-leaf" transform="translate(418 209) rotate(41) scale(.8)"/>
    </g>
  </svg>
</template>

<style scoped>
.dish { display: block; width: 100%; }
.pizza { transition: transform .52s cubic-bezier(.3,1.25,.6,1); transform-origin: 300px 215px; }
.pizza.baking { transform: translateY(61px) scale(.82,.56); }
.drop { animation: drop .37s cubic-bezier(.26,1.6,.4,1) both; }
.spread { animation: spread .31s ease-out; }
.cheese { transition: transform .48s; }
.melted { transform: scale(1.45,1.22); }
.stretch { transform-origin: 300px 282px; animation: stretch .48s forwards; }
.steam { animation: steam 1.6s infinite ease-in-out; }
@keyframes drop { from { transform: translateY(-64px) scale(.28); opacity: .35; } }
@keyframes spread { from { transform: scale(.55); } }
@keyframes stretch {
  0% { transform: scaleY(.25); }
  45% { transform: scaleY(1.28); }
  100% { transform: scaleY(.1); opacity: 0; }
}
@keyframes steam { 0% { opacity: 0; transform: translateY(38px); } 50% { opacity: .85; } 100% { opacity: 0; transform: translateY(-32px); } }
@media (prefers-reduced-motion: reduce) {
  svg * { animation: none; transition: none; }
  .stretch { display: none; }
}
</style>
