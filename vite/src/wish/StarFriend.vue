<script setup>
defineProps({ motion: { type: String, default: '' } })
</script>

<template>
  <svg class="star-friend" viewBox="0 0 400 400" aria-hidden="true" fill="none"
    stroke-linecap="round" stroke-linejoin="round" :data-motion="motion">
    <defs>
      <radialGradient id="wish-halo">
        <stop offset=".48" stop-color="#ffe18f" stop-opacity=".5"/>
        <stop offset=".81" stop-color="#ffc660" stop-opacity=".19"/>
        <stop offset="1" stop-color="#ffbc50" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="wish-gold" cx=".42" cy=".34" r=".65">
        <stop stop-color="#fffbd0"/><stop offset=".3" stop-color="#fff284"/>
        <stop offset=".66" stop-color="#ffdb36"/><stop offset=".88" stop-color="#ffaf25"/>
        <stop offset="1" stop-color="#ff7424"/>
      </radialGradient>
      <linearGradient id="wish-rim" x2=".19" y2="1">
        <stop stop-color="#ffffe1"/><stop offset=".55" stop-color="#fff898"/><stop offset="1" stop-color="#ffc948"/>
      </linearGradient>
      <radialGradient id="wish-eye" cx=".5" cy=".97" r=".87">
        <stop stop-color="#ff9558"/><stop offset=".33" stop-color="#9b485d"/>
        <stop offset=".78" stop-color="#462040"/><stop offset="1" stop-color="#321637"/>
      </radialGradient>
      <radialGradient id="wish-pink">
        <stop stop-color="#ff747f"/><stop offset=".56" stop-color="#ff8275" stop-opacity=".9"/>
        <stop offset="1" stop-color="#ff9670" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="wish-hat" x2=".95" y2=".36">
        <stop stop-color="#4465ef"/><stop offset=".27" stop-color="#86aaff"/>
        <stop offset=".69" stop-color="#8253e8"/><stop offset="1" stop-color="#5731b6"/>
      </linearGradient>
      <linearGradient id="wish-trim" x2=".3" y2="1">
        <stop stop-color="#efffff"/><stop offset=".55" stop-color="#85f6fd"/><stop offset="1" stop-color="#54b5ff"/>
      </linearGradient>
      <path id="wish-glint" d="M0-17Q2-2 13 0Q2 2 0 17Q-2 2-13 0Q-2-2 0-17Z" fill="currentColor"/>
      <g id="wish-pupil">
        <ellipse rx="24" ry="31" fill="url(#wish-eye)" stroke="#57243b" stroke-width="3"/>
        <ellipse cx="-8" cy="-11" rx="9" ry="10" fill="white" stroke="none"/>
        <circle cx="9" cy="1" r="4" fill="white" stroke="none"/>
        <path d="M-8 21Q0 28 9 20" stroke="#ffdb79" stroke-width="4"/>
      </g>
      <g id="wish-cheek">
        <ellipse rx="40" ry="25" fill="url(#wish-pink)"/>
        <path d="M-9-5l-4 9M2-5l-4 9M13-5l-4 9" stroke="#f46c63" stroke-width="3.5"/>
      </g>
    </defs>

    <circle cx="195" cy="207" r="200" fill="url(#wish-halo)"/>
    <g class="floating">
      <g class="body">
        <path d="M153 84C170 49 202 49 220 83L244 126Q250 139 267 141L316 147C352 151 364 178 337 205L300 241Q289 252 293 268L304 322C312 359 287 381 251 362L205 338Q186 328 166 338L120 362C84 381 60 359 68 322L80 266Q83 252 71 240L34 204C8 179 18 151 54 147L106 141Q123 139 130 126Z"
          fill="url(#wish-gold)" stroke="url(#wish-rim)" stroke-width="7"/>
        <path d="M78 322Q68 372 123 344L165 324Q186 314 208 324L251 345Q298 366 297 327Q304 380 252 357L203 333Q187 325 169 333L118 357Q65 381 78 322Z" fill="#ffab26"/>
        <path d="M43 180Q44 167 61 165L107 159M123 153l5-3M140 135l13-23" stroke="#fffde1" stroke-width="12"/>
        <path d="M267 156L310 161Q326 163 329 174M86 323l8-37" stroke="#fff79b" stroke-width="8"/>
        <path d="M263 344Q287 353 285 330" stroke="#ffe865" stroke-width="8"/>

        <g transform="translate(178 103) rotate(-13)">
          <ellipse cy="8" rx="59" ry="17" fill="#ed8c25" opacity=".45"/>
          <path d="M-53 0L-10-75Q0-90 10-75L53 0Z" fill="url(#wish-hat)" stroke="#ddd8ff" stroke-width="5"/>
          <path d="M-38-27Q-10-30 20-57L27-45Q-7-16-47-11ZM2-3Q25-13 39-25L47-11L31-2Z" fill="url(#wish-trim)"/>
          <use href="#wish-glint" transform="translate(-6 -53) scale(.48)" color="#fff5a7"/>
          <circle cx="13" cy="-24" r="5" fill="#ffde60"/>
          <path d="M-55-9Q-5 2 55-9C70-12 73 9 57 13Q0 26-57 13C-73 9-70-12-55-9Z"
            fill="url(#wish-trim)" stroke="#6465d5" stroke-width="4"/>
          <path d="M-51 0L-23 4" stroke="white" stroke-width="6"/>
          <circle cy="-79" r="15" fill="url(#wish-gold)" stroke="#fff6b2" stroke-width="4"/>
          <circle cx="-4" cy="-84" r="5" fill="white"/>
        </g>

        <use href="#wish-cheek" x="96" y="240"/><use href="#wish-cheek" x="277" y="240"/>
        <g stroke="#57243b" stroke-width="10">
          <path v-if="motion==='wish'" d="M103 202Q126 228 149 202M223 202Q246 228 269 202"/>
          <path v-else-if="motion==='happy'" d="M103 209Q125 171 149 209M223 209Q246 171 269 209"/>
          <g v-else class="eyes">
            <use href="#wish-pupil" x="126" y="204"/>
            <path v-if="motion==='waving'" d="M224 210Q246 174 269 209"/>
            <use v-else href="#wish-pupil" x="246" y="204"/>
          </g>
        </g>
        <path v-if="motion==='wish'" d="M165 238Q186 258 207 238" stroke="#86382e" stroke-width="7"/>
        <g v-else class="mouth">
          <path d="M161 233Q186 241 211 233C208 281 164 281 161 233Z" fill="#8d3040" stroke="#6c2a38" stroke-width="5"/>
          <path d="M170 256Q186 245 202 256Q187 276 170 256Z" fill="#ff8c92"/>
        </g>
      </g>

      <g class="wave">
        <path d="M84 271Q87 253 70 244C46 212 10 232 15 259C18 282 53 302 75 285Q81 281 84 271Z"
          fill="url(#wish-gold)" stroke="#fff4a0" stroke-width="5"/>
        <path d="M29 250Q30 242 40 241" stroke="#fffde6" stroke-width="7"/>
      </g>

      <g class="wand">
        <path d="M292 303L353 113" stroke="#fff5b4" stroke-width="17"/>
        <path d="M292 303L353 113" stroke="#9263ee" stroke-width="10"/>
        <path d="M292 303L353 113" stroke="#8af8ff" stroke-dasharray="7 15" stroke-linecap="butt" stroke-width="10"/>
        <path d="M355 110Q313 101 290 53M352 111Q316 106 284 82" stroke="#ff9bdc" stroke-width="7"/>
        <path d="M355 110Q313 96 274 54" stroke="#90eeff" stroke-width="6"/>
        <g transform="translate(354 103)">
          <g class="spark">
            <circle r="58" fill="url(#wish-halo)"/>
            <path d="M-5-32Q0-45 6-32L14-16L32-14Q44-12 35-3L21 10L24 29Q26 39 16 34L0 25L-17 34Q-26 39-24 28L-21 10L-35-3Q-45-12-32-14L-14-16Z"
              transform="rotate(16)" fill="url(#wish-gold)" stroke="#fff9d0" stroke-width="5"/>
            <use href="#wish-glint" color="white" transform="scale(1.12)"/>
          </g>
        </g>
        <path d="M286 248Q290 228 311 231Q344 223 346 251C349 282 309 293 294 279Q279 269 286 248Z"
          fill="url(#wish-gold)" stroke="#fff1a1" stroke-width="5"/>
        <path d="M298 249Q299 244 307 244" stroke="#fffde6" stroke-width="7"/>
      </g>
    </g>
    <g class="twinkle" color="#ffffc1">
      <use href="#wish-glint" x="67" y="98"/>
      <use href="#wish-glint" transform="translate(357 316) scale(.86)"/>
      <use href="#wish-glint" transform="translate(316 45) scale(.8)" color="#c4faff"/>
    </g>
  </svg>
</template>

<style scoped>
.star-friend { display: block; width: 100%; }
.floating { transform-origin: 47% 55%; animation: float 3.4s ease-in-out infinite; }
.eyes { transform-origin: 47% 51%; animation: blink 4.8s infinite; }
.wave { transform-origin: 20% 67%; animation: hello 6s ease-in-out infinite; }
.wand { transform-origin: 76% 65%; animation: draw 3.4s ease-in-out infinite; }
.spark { animation: glow 1.3s ease-in-out infinite alternate; }
.twinkle { animation: glint 1.48s ease-in-out infinite alternate; }
[data-motion="waving"] .wave { animation: wave .3s ease-in-out 4 alternate; }
[data-motion="happy"] .floating { animation: jump .56s ease-in-out 2; }
[data-motion="happy"] .mouth { transform-origin: 47% 59%; transform: scale(1.2); }
[data-motion="happy"] .wand { animation: cheer .4s ease-in-out 3; }
[data-motion="wish"] .wave { transform: translate(96px, 38px) rotate(18deg); animation: none; }
[data-motion="wish"] .wand { transform: translate(-91px, 27px) rotate(27deg); animation: none; }
[data-motion="wish"] .floating { animation: breathe 2.4s ease-in-out infinite; }
@keyframes float { 50% { transform: translateY(9px) rotate(3deg); } }
@keyframes blink { 45%, 49%, 80%, 84% { transform: none; } 47%, 82% { transform: scaleY(.05); } }
@keyframes hello { 8%, 21% { transform: rotate(30deg); } 15%, 28% { transform: none; } }
@keyframes wave { from { transform: rotate(-7deg); } to { transform: rotate(62deg); } }
@keyframes draw { 50% { transform: rotate(-7deg); } }
@keyframes glow { from { transform: scale(.88) rotate(-10deg); } to { transform: scale(1.04) rotate(8deg); } }
@keyframes glint { from { opacity: .48; } to { opacity: 1; } }
@keyframes jump { 50% { transform: translateY(-7px) rotate(-5deg) scale(1.01); } }
@keyframes cheer { 50% { transform: translateY(-15px) rotate(-9deg); } }
@keyframes breathe { 50% { transform: translateY(6px) scale(.97); } }
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; }
}
</style>
