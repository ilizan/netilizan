<script setup>
import { computed } from 'vue'
import Piece from './Piece.vue'
import { flavors, scoops } from './recipe.js'

const props = defineProps({
  recipe: { type: Object, required: true },
  phase: String,
  progress: { type: Number, default: 0 },
  bites: { type: Number, default: 0 },
})

const balls = computed(() => scoops(props.recipe))
const toppings = computed(() => props.recipe.pieces.filter(p => !(p.name in flavors)).map(item => {
  // The garnish rests lower in the valley between two scoops.
  return item.spot === 0 && balls.value.length === 2 ? { ...item, y: 92 } : item
}))
</script>

<template>
  <svg viewBox="0 0 600 480" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">
    <defs>
      <!-- The scoop paints are shared with the tray and the flying spoonful. -->
      <radialGradient v-for="(colors, name) in flavors" :key="name" :id="'ice-'+name" cx=".36" cy=".24" r=".74">
        <stop :stop-color="colors[0]"/><stop offset=".48" :stop-color="colors[1]"/><stop offset="1" :stop-color="colors[2]"/>
      </radialGradient>
      <linearGradient id="ice-fudge" x2="0" y2="1">
        <stop stop-color="#bc7450"/><stop offset=".58" stop-color="#803f2e"/><stop offset="1" stop-color="#5a2925"/>
      </linearGradient>
      <linearGradient id="ice-glass">
        <stop stop-color="#4abecf"/><stop offset=".16" stop-color="#abf0fd"/>
        <stop offset=".37" stop-color="#f0fffd"/><stop offset=".65" stop-color="#9ce5f1"/>
        <stop offset=".87" stop-color="#54c3da"/><stop offset="1" stop-color="#a8f6fb"/>
      </linearGradient>
      <linearGradient id="ice-bowl" x2="0" y2="1">
        <stop stop-color="#e5ffff" stop-opacity=".44"/><stop offset=".35" stop-color="#cbffff" stop-opacity=".36"/>
        <stop offset=".83" stop-color="#76ddee" stop-opacity=".57"/><stop offset="1" stop-color="#47b3cc" stop-opacity=".95"/>
      </linearGradient>
      <linearGradient id="ice-rim" x2=".02" y2="1">
        <stop stop-color="white"/><stop offset=".6" stop-color="#acffff"/><stop offset="1" stop-color="#49c4dd"/>
      </linearGradient>
      <g id="ice-stick">
        <rect x="-19" y="0" width="38" height="196" rx="8" fill="#fff6df" stroke="#d17056" stroke-width="4"/>
        <path v-for="i in 5" :key="i" :transform="'translate(0 '+(i*35-14)+')'" fill="#fc6b8b" d="M-17 0L17-16V1L-17 18Z"/>
        <path d="M-10 9V178" opacity=".52" stroke="white" stroke-width="6"/>
        <ellipse rx="18" ry="5" fill="#9b4834" stroke="#d17056" stroke-width="3"/>
      </g>
      <g id="ice-leaf" fill="url(#leaf)" stroke="#398b69" stroke-width="3">
        <path d="M0 0Q-5-79 90-74Q85-9 0 0Z"/>
        <path d="M-2 5Q19-29 64-55M21-22L46-25M41-37L45-53" fill="none"/>
      </g>
      <g id="ice-shine" fill="white">
        <path d="M0-15Q2-2 12 0Q2 1 0 15Q-2 1-12 0Q-2-1 0-15Z"/>
      </g>
      <clipPath id="ice-bites">
        <path v-if="bites===1" d="M0 111H163Q194 168 249 121Q295 192 343 131Q388 161 435 103H600V480H0Z"/>
        <path v-else-if="bites===2" d="M0 180H106Q139 229 176 194Q208 245 243 203Q303 265 333 199Q385 250 428 195Q464 221 493 175H600V480H0Z"/>
        <rect v-else width="600" height="480"/>
      </clipPath>
      <clipPath id="ice-inside">
        <path d="M0 0H600V201H512C500 323 386 364 300 364S100 323 88 201H0Z"/>
      </clipPath>
    </defs>

    <ellipse cx="300" cy="437" rx="179" ry="34" fill="#644584" opacity=".18"/>
    <g stroke="#3388a6" stroke-width="4.5" fill="url(#ice-glass)">
      <path d="M164 428V438C164 478 436 478 436 438V428Z"/>
      <ellipse cx="300" cy="428" rx="136" ry="30"/>
      <path d="M252 341Q277 367 273 393Q270 410 236 417C201 438 395 449 368 417Q329 410 327 393Q320 366 350 341Z"/>
      <ellipse cx="300" cy="368" rx="45" ry="21"/>
      <path d="M88 201C100 323 214 364 300 364S500 323 512 201Z" opacity=".8"/>
      <ellipse cx="300" cy="201" rx="219" ry="55" fill="#91d9e9"/>
      <ellipse cx="300" cy="202" rx="207" ry="44" stroke="#d5fffd" stroke-width="8" fill="#67c4d6"/>
    </g>
    <path d="M178 426Q184 416 228 410M186 436Q228 452 310 451M286 395Q288 411 263 416M277 369L290 372" stroke="#fff" stroke-width="7"/>

    <g v-if="bites<3" clip-path="url(#ice-bites)">
      <path d="M100 201C132 397 468 397 500 201Q288 137 100 201Z" fill="#ff8eaa"/>
      <path d="M112 236Q161 275 222 267T327 283Q403 299 484 244C462 304 346 341 257 319Q137 298 112 236Z" fill="#ffe0b4"/>
      <path d="M135 198Q174 123 235 177Q277 112 343 171Q405 128 465 198" fill="#fff3cd" stroke="#e69951" stroke-width="4"/>
      <use href="#ice-stick" transform="translate(85 71) rotate(-29)"/>
      <use href="#ice-stick" transform="translate(146 22) rotate(-21)"/>
      <use href="#ice-leaf" transform="translate(397 150) rotate(-33) scale(1.15)"/>
      <use href="#ice-leaf" transform="translate(406 149) rotate(11) scale(1.25)"/>
      <g clip-path="url(#ice-inside)">
        <g v-for="ball in balls" :key="ball.id" :transform="'translate('+ball.x+' '+ball.y+') rotate('+ball.angle+')'">
          <g class="scoop">
            <Piece :name="ball.name" :progress="progress" :x="-ball.size/2" :y="-ball.size/2" :width="ball.size" :height="ball.size"/>
          </g>
        </g>
      </g>
      <g v-for="item in toppings" :key="item.id" :transform="'translate('+item.x+' '+item.y+') rotate('+item.angle+')'">
        <g class="scoop">
          <ellipse cy="26" rx="30" ry="8" fill="#6a2e23" opacity=".17"/>
          <Piece :name="item.name" x="-45" y="-45" width="90" height="90"/>
        </g>
      </g>
    </g>

    <path d="M88 201C100 323 214 364 300 364S500 323 512 201C512 271 88 271 88 201Z" fill="url(#ice-bowl)" stroke="#308da9" stroke-width="4.5"/>
    <path d="M81 200C81 271 519 271 519 200Q530 204 519 222C501 295 99 295 81 222Q70 204 81 200Z" stroke="#308da9" stroke-width="4" fill="url(#ice-rim)"/>
    <path d="M123 237Q203 268 331 261M411 253L436 248M126 257Q137 282 168 299" stroke="white" stroke-width="9"/>
    <path d="M140 247Q169 322 246 339M195 272Q212 322 263 342M466 259Q435 323 353 340M405 271Q388 318 337 343" stroke="#37a5bb" stroke-width="6" opacity=".45"/>
    <use href="#ice-shine" x="199" y="295"/>
    <use href="#ice-shine" x="409" y="287"/>
    <use href="#ice-shine" transform="translate(367 315) scale(.65)"/>
    <use href="#ice-shine" transform="translate(240 318) scale(.6)"/>
    <g transform="translate(300 308)">
      <circle r="51" fill="#ffbb39" stroke="#db7a28" stroke-width="4"/>
      <circle r="44" fill="#fff1aa" stroke="#fffadc" stroke-width="6"/>
      <use href="#piece-heart" transform="translate(-45 -45) scale(.9)"/>
    </g>
    <g v-if="phase==='special'" class="twinkle" stroke="#ffbc49" stroke-width="1.4">
      <use href="#ice-shine" transform="translate(549 129) scale(1.6)"/>
      <use href="#ice-shine" transform="translate(59 279) scale(1.5)"/>
      <use href="#ice-shine" x="534" y="164"/>
    </g>
  </svg>
</template>

<style scoped>
.scoop { animation: scoop .4s cubic-bezier(.25,1.44,.5,1) both; }
.twinkle { animation: glimmer 1s ease-in-out infinite alternate; }
@keyframes scoop { from { transform: translateY(-36px) scale(.44); opacity: .25; } }
@keyframes glimmer { to { transform: translateY(-16px); opacity: .3; } }
@media (prefers-reduced-motion:reduce) { * { animation: none !important; } }
</style>
