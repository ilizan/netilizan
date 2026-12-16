<script setup>
defineProps({ running: Boolean, whistle: Number })
defineEmits(['whistle'])
</script>

<template>
  <button aria-label="让小火车鸣笛" :class="{ running }" @click="$emit('whistle')">
    <span class="steam" v-for="n in 4" :key="n" :style="{ animationDelay: -n * .68 + 's' }"></span>
    <span class="burst" v-if="whistle" :key="whistle">
      <span class="steam" v-for="n in 4" :key="n" :style="{ animationDelay: n * .12 + 's' }"></span>
    </span>
    <span class="engine" :class="{ beep:whistle }" :key="'beep'+whistle">
      <img src="./art/train.svg" alt="" draggable="false"/>
      <svg viewBox="0 0 454 304" class="gear" aria-hidden="true">
        <g v-for="([x,y,scale], i) in [[109,248,1.02],[243,251,.96],[348,260,.78]]" :key="i"
          :transform="'translate('+x+' '+y+') scale('+scale+')'">
          <g class="spokes" :style="{ '--period': i===2 ? '.42s' : '.55s' }">
            <path v-for="n in 8" :key="n" d="M0 18V33" :transform="'rotate('+n*45+')'"
              fill="none" stroke="#ff8651" stroke-width="8"/>
          </g>
        </g>
        <g class="rod">
          <path d="M109 251H243" stroke="#7c3e1b" stroke-width="20" stroke-linecap="round"/>
          <path d="M109 249H243" stroke="#ffe595" stroke-width="13" stroke-linecap="round"/>
          <g v-for="x in [109,243]" :key="x">
            <circle :cx="x" cy="249" r="11" fill="#355267" stroke="#fcae32" stroke-width="4"/>
            <circle :cx="x-2" cy="247" r="4" fill="#96cbe1"/>
          </g>
        </g>
      </svg>
    </span>
    <svg viewBox="0 0 330 258" class="wagon" aria-hidden="true" stroke-linejoin="round">
      <defs>
        <linearGradient id="car-body" x2=".07" y2="1">
          <stop stop-color="#dfff91"/><stop offset=".45" stop-color="#8dd343"/><stop offset="1" stop-color="#429a48"/>
        </linearGradient>
        <linearGradient id="car-wood" x2="0" y2="1">
          <stop stop-color="#fffaba"/><stop offset=".47" stop-color="#ffd14c"/><stop offset="1" stop-color="#f28527"/>
        </linearGradient>
      </defs>
      <path d="M20 170H330" stroke="#2c4662" stroke-width="24"/>
      <path d="M31 172H330" stroke="#557584" stroke-width="6"/>
      <g transform="translate(146 103)" stroke="#9c5634" stroke-width="5">
        <ellipse cx="-43" cy="-52" rx="18" ry="43" transform="rotate(-16 -43 -52)" fill="#fff9e9"/>
        <ellipse cx="20" cy="-52" rx="18" ry="43" transform="rotate(12 20 -52)" fill="#fff9e9"/>
        <path d="M-38 -37L-46 -71M18 -37L23 -71" stroke="#ffa6a1" stroke-width="14" stroke-linecap="round"/>
        <ellipse cy="-1" rx="65" ry="48" fill="#fff8ea"/>
        <g stroke="none">
          <circle cx="-12" cy="-5" r="7" fill="#573327"/><circle cx="35" cy="-5" r="7" fill="#573327"/>
          <ellipse cx="12" cy="4" rx="7" ry="5" fill="#eb856d"/>
          <ellipse cx="-31" cy="10" rx="9" ry="6" fill="#ffa9a3"/><ellipse cx="49" cy="10" rx="9" ry="6" fill="#ffa9a3"/>
        </g>
        <path d="M-1 10Q4 20 12 11Q20 20 25 10" fill="none" stroke-width="4"/>
      </g>
      <rect x="21" y="129" width="248" height="74" rx="13" fill="url(#car-body)" stroke="#386840" stroke-width="6"/>
      <path d="M47 136V197M244 135V199" stroke="#ffdf7a" stroke-width="16"/>
      <rect x="10" y="120" width="270" height="22" rx="8" fill="url(#car-wood)" stroke="#aa5b27" stroke-width="5"/>
      <path d="M125 170C104 148 83 178 125 193Q166 176 145 164Q135 159 125 170Z" fill="#ff665e" stroke="#c0402c" stroke-width="4"/>
      <g v-for="x in [78,216]" :key="x" :transform="'translate('+x+' 219)'">
        <circle r="35" fill="#f24734" stroke="#213957" stroke-width="8"/>
        <circle r="29" fill="none" stroke="#ffd05c" stroke-width="5"/>
        <g class="spokes" style="--period:.39s">
          <path d="M-22 0H22M0 -22V22M-16 -16L16 16M-16 16L16 -16" stroke="#ffb96b" stroke-width="6"/>
        </g>
        <circle r="10" fill="#334966" stroke="#ffd041" stroke-width="5"/>
      </g>
    </svg>
  </button>
</template>

<style scoped>
button { display:block; }
.engine, .engine img, .gear { width:100%; display:block; }
.engine { position:relative; transform-origin:bottom; }
.gear { position:absolute; inset:0; }
.wagon { position:absolute; width:71%; left:-67%; bottom:0; }
.steam {
  position:absolute; left:68%; top:13%; width:10%; aspect-ratio:1;
  border-radius:50%; opacity:0; background:#fff;
  box-shadow:-.5em 0 0 -.08em white, .4em .25em 0 -.1em white;
  animation:smoke 2.72s linear infinite;
}
.burst .steam { animation:smoke 1.4s ease-out; width:14%; }
.beep { animation:beep .5s ease-in-out; }
.running .engine { animation:bounce .4s ease-in-out infinite alternate; }
.running .spokes { animation:rotate var(--period) linear infinite; }
.running .rod { animation:rod .55s linear infinite; }
.running .wagon { animation:bounce .45s ease-in-out infinite alternate; transform-origin:bottom; }
@keyframes rotate { to { transform:rotate(1turn); } }
@keyframes rod { from { transform:rotate(0turn) translateX(20px) rotate(0turn); } to { transform:rotate(1turn) translateX(20px) rotate(-1turn); } }
@keyframes bounce { to { transform:translateY(-1.7%); } }
@keyframes beep { 25%,67% { transform:scale(.98,1.045); } 48% { transform:scale(1.03,.95); } }
@keyframes smoke {
  0% { transform:translate(0,-5%) scale(.65); opacity:0; }
  18% { opacity:.94; }
  55% { transform:translate(-125%,-187%) scale(1.33); opacity:.86; }
  100% { transform:translate(-305%,-320%) scale(1.9); opacity:0; }
}
</style>
