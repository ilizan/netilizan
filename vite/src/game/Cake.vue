<script setup>
import { computed } from 'vue'
import { creams } from './recipe'

const props = defineProps({
  recipe: { type: Object, required: true },
  phase: { type: String, required: true },
  bites: { type: Number, default: 0 },
})

const frosting = computed(() => creams[props.recipe.cream])
const layers = computed(() => [...props.recipe.pieces].sort((a, b) => a.y - b.y))
const swirls = Array.from({ length: 14 }, (_, i) => {
  const angle = (i + .5) * Math.PI / 7
  return { x: 300 - Math.cos(angle) * 197, y: 140 - Math.sin(angle) * 58 }
})
</script>

<template>
  <svg class="cake" viewBox="0 0 600 440" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"
    :style="frosting">
    <defs>
      <linearGradient id="sponge" x2="0" y2="1">
        <stop stop-color="#df802a"/><stop offset=".45" stop-color="#ffbc50"/>
        <stop offset=".8" stop-color="#ffd476"/><stop offset="1" stop-color="#f5a045"/>
      </linearGradient>
      <linearGradient id="side-light">
        <stop stop-color="#a14219" stop-opacity=".25"/><stop offset=".27" stop-color="#fffbd4" stop-opacity=".32"/>
        <stop offset=".58" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#be4622" stop-opacity=".29"/>
      </linearGradient>
      <linearGradient id="ceramic" x2=".04" y2="1">
        <stop stop-color="#85ded6"/><stop offset=".65" stop-color="#c1fcdf"/><stop offset="1" stop-color="#80dcd6"/>
      </linearGradient>
      <linearGradient id="creamTop" x2=".25" y2="1">
        <stop stop-color="var(--base)"/><stop offset=".62" stop-color="var(--light)"/><stop offset="1" stop-color="var(--base)"/>
      </linearGradient>
      <linearGradient id="creamEdge" x2="0" y2="1">
        <stop stop-color="var(--shade)"/><stop offset=".63" stop-color="var(--base)"/><stop offset="1" stop-color="var(--shade)"/>
      </linearGradient>
      <g id="swirl" stroke-width="2.5" stroke="var(--edge)">
        <ellipse rx="32" ry="12" cy="4" fill="#af451b" opacity=".17" stroke="none"/>
        <path d="M-26 3Q-37-7-21-19Q-20-28-5-34Q6-38 7-49Q19-46 18-30Q29-28 26-15Q36-7 26 4Q3 17-26 3Z" fill="var(--base)"/>
        <path d="M8-45Q14-31-4-22Q-29-13-19 3Q-21-8-4-12Q23-19 8-45M19-27Q28-10 4-6Q-2-3 1 6Q0 1 12-1Q33-8 19-27" fill="var(--shade)" stroke="none"/>
        <path d="M-24-7Q-23-15-13-18M-13-26L-5-30" stroke="var(--light)" stroke-width="6" fill="none"/>
      </g>
      <clipPath id="batter">
        <path d="M72 133H528V304C528 396 72 396 72 304Z"/>
      </clipPath>
      <mask id="nibbles" maskUnits="userSpaceOnUse" x="-30" y="-120" width="680" height="600">
        <rect x="-30" y="-120" width="680" height="600" fill="white"/>
        <g v-if="bites > 0" fill="black">
          <circle v-for="(p,i) in [[75,182],[123,111],[188,71],[38,266],[114,36]]" :key="i" :cx="p[0]" :cy="p[1]" r="68"/>
        </g>
        <g v-if="bites > 1" fill="black">
          <circle cx="106" cy="280" r="142"/><circle cx="248" cy="113" r="125"/>
          <circle cx="257" cy="225" r="83"/><circle cx="317" cy="21" r="103"/>
        </g>
      </mask>
    </defs>

    <ellipse cx="298" cy="368" rx="277" ry="66" fill="#c25c36" opacity=".23"/>
    <path d="M19 306C19 469 581 469 581 306" fill="#54c3be" stroke="#609d99" stroke-width="5"/>
    <ellipse cx="300" cy="303" rx="283" ry="100" fill="url(#ceramic)" stroke="#529894" stroke-width="4.5"/>
    <ellipse cx="300" cy="304" rx="273" ry="91" fill="none" stroke="#f1fff0" stroke-width="6"/>
    <ellipse cx="300" cy="302" rx="244" ry="77" fill="#72c7bb"/>
    <ellipse cx="300" cy="306" rx="237" ry="70" fill="#cdf7df"/>
    <g v-if="bites < 3" mask="url(#nibbles)">
      <ellipse cx="300" cy="315" rx="232" ry="68" fill="#b2734c" opacity=".28"/>
      <g clip-path="url(#batter)">
        <rect x="72" y="132" width="456" height="246" fill="url(#sponge)"/>
        <circle v-for="i in 138" :key="i" :cx="76+i*123.57%450" :cy="154+(i*i*13.68)%225"
          :r="i%4+1.2" :fill="i%3?'#c97b27':'#fff9cb'" opacity=".37"/>
        <path d="M62 218C87 311 523 310 539 218V258C517 368 75 366 62 258Z" fill="#fff7df" stroke="#d5823d" stroke-width="5"/>
        <path d="M61 239C89 349 517 348 536 238" fill="none" stroke="#ff937f" stroke-width="17"/>
        <g v-for="i in 9" :key="i" :transform="'translate('+(300+(i-5)*52)+' '+(326-3.17*(i-5)**2)+') rotate('+(-8*(i-5))+')'">
          <path d="M-17 -5Q-13-19 0-23Q15-17 17-4Q17 6 0 6Q-19 6-17-5" fill="#fe6070" stroke="#d34e40" stroke-width="2"/>
          <path d="M-7-4L0-15L7-4" fill="none" stroke="#ffb49a" stroke-width="3"/>
        </g>
        <rect x="72" y="135" width="456" height="248" fill="url(#side-light)"/>
      </g>
      <path d="M72 142V304C72 396 528 396 528 304V141" fill="none" stroke="#c17136" stroke-width="5"/>
      <g :key="recipe.cream" class="icing">
        <path d="M65 138L66 207Q70 239 96 230C104 225 111 228 113 242Q119 290 148 265Q153 262 155 246Q157 226 175 236Q206 256 231 239Q247 230 251 250C255 291 286 292 293 259Q297 235 319 247Q338 257 355 246Q375 232 379 251C386 290 421 283 421 245Q422 223 436 231Q476 254 481 221Q490 204 500 216Q520 243 533 208L535 138Z"
          fill="url(#creamEdge)" stroke="var(--edge)" stroke-width="4"/>
        <ellipse cx="300" cy="140" rx="235" ry="83" fill="url(#creamTop)" stroke="var(--edge)" stroke-width="4"/>
        <ellipse cx="300" cy="139" rx="227" ry="76" fill="none" stroke="var(--light)" stroke-width="7"/>
        <path d="M123 231l3 16M262 250l2 12M392 243l3 13M87 197l1 9" fill="none" stroke="var(--light)" stroke-width="7"/>
        <g v-for="(p,i) in swirls" :key="i" :transform="'translate('+p.x+' '+p.y+')'">
          <use href="#swirl"/>
          <path d="M-9 -10l4 4" :stroke="['#ff8086','#54c7c5','#ffa631'][i%3]" stroke-width="5"/>
          <path d="M7 -19l6 -1" :stroke="['#ffbc4c','#ff7a97','#a883d0'][i%3]" stroke-width="4"/>
        </g>
      </g>
      <g v-for="item in layers" :key="item.id" :transform="'translate('+item.x+' '+item.y+')'">
        <ellipse cy="5" rx="32" ry="9" fill="#b76041" opacity=".19"/>
        <g class="pop">
          <g :transform="'rotate('+item.angle+')'">
            <svg x="-46" y="-79" width="92" height="92" viewBox="0 0 100 100">
              <use :href="'#piece-'+item.name"/>
            </svg>
          </g>
        </g>
      </g>
      <Transition name="candle">
        <g v-if="phase==='wish'" class="candle" transform="translate(300 147)">
          <ellipse rx="35" ry="10" fill="#b86048" opacity=".3"/>
          <rect x="-16" y="-98" width="32" height="99" rx="7" fill="#fff5cf" stroke="#ae5f4f" stroke-width="3.5"/>
          <path v-for="i in 4" :key="i" :transform="'translate(0 '+(-22*i)+')'" d="M-14 7L14-8V4L-14 19Z" fill="#ff7392"/>
          <path d="M0-99V-112" stroke="#78483a" stroke-width="4"/>
          <g class="flame">
            <path d="M0-102C-37-107-9-145 3-159Q5-143 18-129Q30-106 0-102Z" fill="#ffae27" stroke="#eb773c" stroke-width="3.5"/>
            <path d="M0-104Q-19-106 0-136Q18-106 0-104" fill="#fffacc"/>
          </g>
        </g>
      </Transition>
      <path v-if="phase==='feed' && !bites" class="puff" d="M300 36q-10-16 9-25t5-23q-12-18 9-24"
        stroke="#fffeef" stroke-width="8" fill="none"/>
    </g>
    <g v-else fill="#d49755">
      <circle v-for="i in 12" :key="i" :cx="165+((i*134.6)%280)" :cy="287+(i**2*14)%50" :r="2+i%4"/>
    </g>
  </svg>
</template>

<style scoped>
.cake { display:block; width:100%; overflow:visible; }
.pop { animation: pop .42s cubic-bezier(.24,1.5,.4,1) both; }
.icing { transform-origin: 50% 38%; animation: pour .35s ease-out; }
.flame { filter: drop-shadow(0 0 14px #fff076); transform-origin: 0 -103px; animation: flicker .44s ease-in-out infinite alternate; }
.candle-leave-active { transition: opacity .23s .29s; }
.candle-leave-to { opacity:0; }
.candle-leave-active .flame { animation: blow .24s ease-in forwards; }
.puff { animation: puff .63s .2s ease-out both; }
@keyframes blow { to { transform:rotate(70deg) scale(.1,1.4); opacity:0; } }
@keyframes puff {
  from { opacity:0; }
  36% { opacity:.95; }
  to { opacity:0; transform:translate(22px,-56px); }
}
@keyframes pop { from { transform: translateY(-56px) scale(.24); opacity: .3; } }
@keyframes pour { 40% { transform: scale(1.04,.93); } }
@keyframes flicker { to { transform: rotate(6deg) scale(.91,1.12); } }
</style>
