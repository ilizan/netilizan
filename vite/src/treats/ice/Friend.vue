<script setup>
defineProps({ motion: String })
</script>

<template>
  <svg viewBox="0 0 400 400" :class="motion" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <radialGradient id="penguin-back" cx=".35" cy=".1" r=".85">
        <stop stop-color="#69c0ed"/><stop offset=".4" stop-color="#3788c6"/><stop offset=".85" stop-color="#275693"/>
        <stop offset="1" stop-color="#244378"/>
      </radialGradient>
      <radialGradient id="penguin-down" cx=".46" cy=".38" r=".65">
        <stop stop-color="white"/><stop offset=".72" stop-color="#fffdf1"/><stop offset="1" stop-color="#bdeafe"/>
      </radialGradient>
      <linearGradient id="penguin-scarf" x2=".1" y2="1">
        <stop stop-color="#ff95a5"/><stop offset=".61" stop-color="#ff546e"/><stop offset="1" stop-color="#d13157"/>
      </linearGradient>
      <linearGradient id="penguin-beak" x2=".15" y2="1">
        <stop stop-color="#fff693"/><stop offset=".42" stop-color="#ffca34"/><stop offset="1" stop-color="#ff882b"/>
      </linearGradient>
      <radialGradient id="penguin-eye" cx=".5" cy=".85" r=".8">
        <stop stop-color="#2d8fb7"/><stop offset=".53" stop-color="#233959"/><stop offset="1" stop-color="#231f3a"/>
      </radialGradient>
      <radialGradient id="penguin-rose">
        <stop stop-color="#fe8089"/><stop offset=".58" stop-color="#ff9e9b" stop-opacity=".79"/>
        <stop offset="1" stop-color="#ffb797" stop-opacity="0"/>
      </radialGradient>
      <g id="penguin-iris">
        <ellipse rx="20" ry="25" stroke="#202747" stroke-width="3" fill="url(#penguin-eye)"/>
        <circle cx="-6" cy="-9" r="8" fill="white"/>
        <circle cx="8" cy="3" r="4.4" fill="white"/>
        <path d="M-6 15Q0 19 7 15" stroke="#8ae3ff" stroke-width="4"/>
      </g>
      <g id="penguin-cheek">
        <ellipse rx="42" ry="25" fill="url(#penguin-rose)"/>
        <path d="M-11-4L-14 3M1-4L-2 3M12-4L9 3" stroke="#e77379" stroke-width="3"/>
      </g>
    </defs>
    <path d="M85 337C81 248 130 238 200 238Q305 226 316 317Q327 387 211 388Q87 391 85 337Z"
      fill="url(#penguin-back)" stroke="#274878" stroke-width="5"/>
    <ellipse cx="205" cy="331" rx="87" ry="53" fill="url(#penguin-down)"/>
    <g fill="url(#penguin-beak)" stroke="#bc622e" stroke-width="4">
      <path d="M157 355C133 343 97 359 91 374C84 393 116 398 153 392C190 385 181 364 157 355Z"/>
      <path d="M243 355C267 343 303 359 309 374C316 393 284 398 247 392C210 385 219 364 243 355Z"/>
      <path d="M106 384Q124 360 153 366M244 366Q277 358 293 382" stroke="#ffe791" stroke-width="8"/>
    </g>
    <g stroke="#274878" stroke-width="5" fill="url(#penguin-back)">
      <g class="flipper">
        <path d="M113 282C83 277 43 229 26 246C2 272 66 339 105 327"/>
        <path d="M30 258Q35 286 73 304" stroke="#5b9ad3" stroke-width="7"/>
      </g>
      <path d="M307 273C342 283 366 344 341 350Q311 355 283 307"/>
      <path d="M327 306Q343 326 337 336" stroke="#5b9ad3" stroke-width="7"/>
    </g>
    <g stroke="#a73754" stroke-width="4">
      <path d="M141 278Q126 317 95 330Q82 338 107 355Q124 364 157 333Q180 307 180 279Z" fill="url(#penguin-scarf)"/>
      <path d="M109 326L132 346M127 311L151 329" stroke="#ffe7b3" stroke-width="8"/>
      <path d="M105 254Q94 262 104 281C130 316 266 317 298 281Q306 265 295 254Z" fill="url(#penguin-scarf)"/>
    </g>
    <g class="head">
      <path d="M55 188C54 116 98 64 179 57Q157 46 173 42Q196 34 214 55C293 52 348 109 347 190C371 260 291 286 201 286S30 261 55 188Z"
        fill="url(#penguin-back)" stroke="#274878" stroke-width="5"/>
      <path d="M82 145Q96 113 121 104M133 99L139 96" stroke="#9ddfff" stroke-width="10"/>
      <path d="M201 158C161 87 86 134 90 188C43 227 97 277 201 277C307 277 356 228 311 188C315 130 241 89 201 158Z"
        fill="url(#penguin-down)"/>
      <use href="#penguin-cheek" x="113" y="225"/>
      <use href="#penguin-cheek" x="289" y="225"/>
      <g class="eyes">
        <use href="#penguin-iris" x="139" y="188"/>
        <use href="#penguin-iris" x="263" y="188"/>
      </g>
      <path class="smile" d="M118 196Q139 165 159 196M243 196Q263 165 284 196" stroke="#273555" stroke-width="8.5"/>
      <g class="bill">
        <path d="M170 218Q201 285 232 218Z" fill="#933936" stroke="#9c422b" stroke-width="5"/>
        <path d="M185 238Q201 225 217 238Q203 260 185 238Z" fill="#ff8990"/>
        <path d="M162 218Q198 181 240 218Q201 234 162 218Z" fill="url(#penguin-beak)" stroke="#b5662f" stroke-width="4"/>
        <path d="M184 210L193 206" stroke="#fff7c6" stroke-width="5"/>
      </g>
      <!-- A tilted sailor cap and a matching golden star. -->
      <g transform="rotate(14 248 78)" stroke="#31679b" stroke-width="4">
        <path d="M165 75C119 54 142 6 227 9C310 3 337 49 290 75Z" fill="url(#penguin-down)"/>
        <path d="M186 28Q169 44 198 59M266 22Q289 32 277 55" stroke="#c1e8f9" stroke-width="7"/>
        <path d="M161 70Q159 60 176 56Q228 45 286 56Q301 60 299 74L294 99Q229 85 163 98Z" fill="url(#penguin-down)"/>
        <path d="M168 82Q226 70 293 83" stroke="#3398cf" stroke-width="9"/>
        <path d="M231 43L241 60L261 64L246 80L249 100L230 91L211 100L215 79L200 63L221 60Z"
          fill="url(#penguin-beak)" stroke="#c87a2c" stroke-width="3.6"/>
        <path d="M219 68L226 66L231 57" stroke="#fffad6" stroke-width="5"/>
      </g>
    </g>
  </svg>
</template>

<style scoped>
svg { display: block; width: 100%; overflow: visible; }
.head { transform-origin: 50% 71%; animation: tilt 4.1s ease-in-out infinite; }
.eyes { transform-origin: 50% 47%; animation: blink 4.7s ease-in-out infinite; }
.flipper { transform-origin: 27% 76%; animation: greet 4.5s ease-in-out infinite; }
.smile, .happy .eyes, .eating .eyes { display: none; }
.happy .smile, .eating .smile { display: block; }
.happy .head { animation: hop .53s ease-in-out 2; }
.waving .flipper { animation: wave .32s ease-in-out 4 alternate; }
.eating .head { animation: nod .36s ease-in-out 3; }
.eating .bill { transform-origin: 50% 55%; animation: munch .36s ease-in-out 3; }
@keyframes tilt { 50% { transform: rotate(-3.5deg) translateY(4px); } }
@keyframes blink { 47%, 53% { transform: scaleY(1); } 50% { transform: scaleY(.04); } }
@keyframes greet { 65%, 85%, 100% { transform: none; } 70%, 80% { transform: rotate(13deg); } 75% { transform: rotate(-9deg); } }
@keyframes wave { to { transform: rotate(31deg); } }
@keyframes nod { 50% { transform: translateY(11px) scaleY(.96); } }
@keyframes munch { 50% { transform: scaleY(.45); } }
@keyframes hop { 50% { transform: rotate(5deg) translateY(-10px); } }
@media (prefers-reduced-motion:reduce) { * { animation: none !important; } }
</style>
