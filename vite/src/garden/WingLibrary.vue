<script setup>
// Light, midtone, edge and veins. The opposite wing reuses the same drawing.
const inks = {
  pearl: ['#fffede','#cdf4ed','#95acd9','#395a78'],
  red: ['#ffd7a1','#ff6471','#db1e54','#6e213d'],
  yellow: ['#fffbc4','#ffe741','#f6a310','#733d12'],
  blue: ['#85fff4','#20baff','#225be3','#18285c'],
  green: ['#edff8a','#87e95a','#00aa85','#0e484e'],
  orange: ['#fff277','#ffb424','#ff6c14','#6e2b1c'],
  purple: ['#ffc5ff','#be80fb','#7540de','#392674'],
}
</script>

<template>
  <svg width="0" height="0" aria-hidden="true" style="position:absolute">
    <defs>
      <radialGradient v-for="(ink, id) in inks" :id="'silk-'+id" :key="id" cx=".23" cy=".53" r=".86">
        <stop :stop-color="ink[0]"/>
        <stop offset=".42" :stop-color="ink[1]"/>
        <stop offset=".89" :stop-color="ink[2]"/>
        <stop offset="1" :stop-color="ink[3]"/>
      </radialGradient>
      <linearGradient id="glitter" x2=".58" y2=".97">
        <stop stop-color="#fff9c1"/><stop offset=".29" stop-color="#dc9340"/>
        <stop offset=".46" stop-color="#fff0a7"/><stop offset=".73" stop-color="#efb656"/><stop offset="1" stop-color="#fffacf"/>
      </linearGradient>
      <linearGradient id="sheen" x2=".75" y2=".86">
        <stop stop-color="white" stop-opacity="0"/><stop offset=".44" stop-color="white" stop-opacity=".38"/>
        <stop offset=".63" stop-color="#fffce7" stop-opacity="0"/><stop offset="1" stop-color="#ff9bea" stop-opacity=".41"/>
      </linearGradient>
      <g id="mantle">
        <path d="M7-11C55-50 137-50 194-2Q219 25 195 48Q198 73 171 82Q167 101 147 104Q122 112 120 153Q115 202 101 190Q90 183 101 150Q104 121 86 127Q66 139 55 124Q32 131 26 106Q6 102 8 77Q-4 55 7-11Z"/>
        <path d="M8-20Q60-112 180-157C273-196 282-183 258-123Q264-103 242-90Q245-70 222-58Q220-32 194-23Q187-3 162-4Q93 11 7 3Z"/>
      </g>
      <path id="silk" fill-rule="evenodd" d="M9 4Q65 5 143-9Q181 0 173 35Q162 69 128 86Q105 103 72 101Q12 105 9 4Z
        M9-19Q84-129 216-151Q226-147 218-133Q197-111 192-82Q181-39 152-23Q86-3 9 0Z"/>
      <g id="wing" stroke-linejoin="round" stroke-linecap="round">
        <use href="#mantle" fill="currentColor" stroke="currentColor" stroke-width="8"/>
        <use href="#mantle" fill="none" stroke="url(#glitter)" stroke-width="1.55"/>
        <use href="#silk" stroke="#fff2cb" stroke-width="2.4"/>
        <use href="#silk" fill="url(#sheen)"/>
        <g fill="none" stroke="currentColor" stroke-width="3.7" opacity=".87">
          <path d="M3-9Q65-51 116-65Q153-82 206-127M31-27Q72-53 87-81L131-126M85-78Q92-52 116-65Q125-40 104-12M120-51Q158-62 190-83M120-45L158-22"/>
          <path d="M6 1Q66 27 109 19Q142 13 170 11M110 19C117 36 100 49 89 60L80 100M15 9Q72 56 89 60Q101 78 115 93M65 47L39 90M110 33L149 73M114 27L166 46"/>
        </g>
        <path d="M6-7C76-75 145-89 206-138M16 10Q85 75 121 87M17 7Q78 25 162 10" fill="none" stroke="url(#glitter)" stroke-width="1.6"/>
        <path d="M9 1Q65-29 86-62Q78-27 51-16L93-25L31-2L62 11L32 10Q39 21 60 37Q23 23 9 1" fill="#fff7c5" opacity=".85"/>
        <g fill="#fff9db">
          <ellipse v-for="([x,y,r],i) in [[238,-146,10],[225,-119,9],[209,-94,7],[198,-68,6],[184,-47,4],[172,-32,3],[158,75,4],[181,51,6],[190,24,7],[184,5,4],[110,136,3],[110,162,4],[69,115,6],[43,110,4],[25,88,4],[17,61,3]]"
            :key="i" :transform="`translate(${x} ${y}) rotate(36)`" :rx="r*.8" :ry="r*1.42"/>
          <path d="M170-143Q121-125 69-83Q110-123 170-143M45-9Q110-21 143-34Q116-17 45-9" opacity=".86"/>
        </g>
        <g transform="rotate(28 124 103)">
          <ellipse cx="124" cy="103" rx="18" ry="16" stroke="url(#glitter)" stroke-width="3" fill="currentColor"/>
          <circle cx="124" cy="103" r="9" fill="#fff6cb"/>
          <circle cx="121" cy="99" r="5" fill="#ffab4b"/>
        </g>
        <path d="M142-120Q144-105 159-105Q145-104 142-89Q141-104 125-105Q140-105 142-120 M67 45Q68 54 77 55Q68 56 67 65Q66 56 57 55Q66 54 67 45" fill="#fff"/>
      </g>
      <g v-for="(ink,id) in inks" :key="id" :id="'wing-'+id" :color="ink[3]" :fill="`url(#silk-${id})`">
        <use href="#wing"/>
      </g>
      <g id="thorax" stroke-linecap="round">
        <path d="M-4-31Q-16-86-55-101M4-31Q16-86 55-101" stroke="#2a354f" stroke-width="3.7" fill="none"/>
        <path d="M-51-99L-58-104M51-99L58-104" stroke="#263754" stroke-width="7.5"/>
        <path d="M0-28C21-23 7 93 0 99C-7 93-21-23 0-28Z" fill="#222841" stroke="#fff5ae" stroke-width="2"/>
        <ellipse cy="-8" rx="11" ry="32" fill="#344063" stroke="#132142" stroke-width="3"/>
        <circle cy="-39" r="11" fill="#242a45"/>
        <path d="M-4-19V7M-6 24Q0 29 6 24M-5 39Q0 44 5 39M-4 54Q0 59 4 54M-3 69Q0 74 3 69" stroke="url(#glitter)" stroke-width="3"/>
        <circle cx="-3" cy="-43" r="3" fill="#bccae4"/>
      </g>
    </defs>
  </svg>
</template>
