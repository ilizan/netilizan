<script setup>
defineProps({ heat: { type: Number, required: true } })
</script>

<template>
  <g class="oven">
    <defs>
      <linearGradient id="pz-brick" x2="0" y2="1">
        <stop stop-color="#ffb864"/><stop offset=".44" stop-color="#ff774b"/><stop offset="1" stop-color="#b83b37"/>
      </linearGradient>
      <radialGradient id="pz-glow" cy=".7" r=".72">
        <stop stop-color="#fff46a"/><stop offset=".5" stop-color="#ff9320"/><stop offset="1" stop-color="#f33212" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="pz-flame" x2=".2" y2="1">
        <stop stop-color="#ff6f17"/><stop offset=".6" stop-color="#ffcf25"/><stop offset="1" stop-color="#fffddf"/>
      </linearGradient>
      <g id="pz-fire">
        <path d="M0 0Q-47-9-28-55Q-17-43-13-48Q-18-83 11-111Q4-79 25-56Q52-20 17-4Z"
          fill="url(#pz-flame)" stroke="#ff8033" stroke-width="4"/>
        <path d="M2-4Q-25-9-10-35L-6-26Q4-38 3-55Q32-8 2-4" fill="#fffdcc"/>
        <ellipse cx="-13" cy="-104" rx="4" ry="8" fill="#ffbf22"/>
      </g>
    </defs>
    <path d="M25 367V248C25-59 575-59 575 248V367Z" fill="url(#pz-brick)" stroke="#973931" stroke-width="7"/>
    <path d="M86 360V249C86 18 514 18 514 249V360Z" fill="#522443" stroke="#8f3125" stroke-width="14"/>
    <path d="M26 253H77M39 178L89 194M83 107L128 142M155 55L184 102M228 31L240 86M372 31L360 86M445 55L416 102M517 107L472 142M561 178L511 194M574 253H523"
      stroke="#af4024" stroke-width="6"/>
    <path d="M178 54Q206 40 239 35M397 42Q456 57 488 90M40 229L42 215M53 161Q59 140 76 121"
      stroke="#ffdc8b" stroke-width="9" fill="none"/>
    <path d="M259 19Q298 12 341 19L332 80Q301 76 268 80Z" fill="#ffda71" stroke="#b74825" stroke-width="5"/>
    <path d="M300 66C258 42 288 25 300 40C311 25 342 42 300 66Z" fill="#ff5948" stroke="#c44031" stroke-width="4"/>
    <path d="M10 340Q10 327 30 327H570Q590 327 590 340V404Q592 460 300 460Q8 460 10 404Z"
      fill="url(#pz-brick)" stroke="#8d3828" stroke-width="6"/>
    <path d="M89 267Q93 237 121 232H479Q507 237 511 267L578 367Q597 416 300 416Q3 416 22 367Z"
      fill="#733645" stroke="#a54632" stroke-width="5"/>
    <ellipse cx="300" cy="308" rx="216" ry="84" fill="#351f34" opacity=".7"/>
    <g v-if="heat > 0">
      <path d="M89 249C89 20 511 20 511 249V328H89Z" fill="url(#pz-glow)"/>
      <g v-for="(y, i) in [266,212,203,205,203,212,266]" :key="i"
        :transform="'translate(' + (127 + i*58) + ' ' + y + ') scale(.94 ' + (heat < 2 ? .68 : .92) + ')'">
        <use href="#pz-fire" class="flame" :style="{ animationDelay: -i * .15 + 's' }" />
      </g>
    </g>
  </g>
</template>

<style scoped>
.oven { transform-origin: 300px 410px; animation: appear .4s ease-out; }
.flame { animation: flicker .43s ease-in-out infinite alternate; }
@keyframes appear { from { transform: scale(.82); opacity: .2; } }
@keyframes flicker { from { transform: scale(.91,.82) rotate(5deg); } to { transform: scale(1.09,1.06) rotate(-3deg); } }
@media (prefers-reduced-motion: reduce) { .oven, .flame { animation: none; } }
</style>
