<script setup>
defineProps({ motion: { type: String, default: '' } })
</script>

<template>
  <svg viewBox="0 0 400 400" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round" :class="motion">
    <defs>
      <radialGradient id="juice-fur" cx=".47" cy=".26" r=".77">
        <stop stop-color="#ffdf99"/><stop offset=".68" stop-color="#ffb555"/><stop offset="1" stop-color="#ee7b33"/>
      </radialGradient>
      <radialGradient id="juice-bib" cx=".5" cy=".35" r=".68">
        <stop stop-color="#fffefa"/><stop offset=".76" stop-color="#fff5da"/><stop offset="1" stop-color="#ffdbad"/>
      </radialGradient>
      <linearGradient id="juice-iris" x2="0" y2="1">
        <stop stop-color="#442337"/><stop offset=".47" stop-color="#51283d"/>
        <stop offset=".76" stop-color="#84504a"/><stop offset="1" stop-color="#d9853e"/>
      </linearGradient>
      <radialGradient id="juice-blush">
        <stop stop-color="#ff7b7c"/><stop offset=".58" stop-color="#ff9181" stop-opacity=".88"/>
        <stop offset="1" stop-color="#ffae84" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="juice-apron" x2=".12" y2="1">
        <stop stop-color="#b0f7c8"/><stop offset="1" stop-color="#33bbab"/>
      </linearGradient>
      <g id="juice-eye">
        <ellipse rx="21" ry="26" fill="url(#juice-iris)" stroke="#713c32" stroke-width="3"/>
        <ellipse cx="-7" cy="-10" rx="8" ry="9" fill="white"/>
        <circle cx="8" cy="3" r="4" fill="white"/>
        <path d="M-7 17Q0 22 7 17" stroke="#ffc66f" stroke-width="3.5"/>
      </g>
      <g id="juice-cheek">
        <ellipse rx="41" ry="26" fill="url(#juice-blush)"/>
        <path d="M-9-5l-4 9m15-9-4 9m15-9-4 9" stroke="#ed7269" stroke-width="3.5"/>
      </g>
    </defs>

    <g stroke="#a95833" stroke-width="5">
      <g class="tail">
        <path d="M269 368C327 392 398 326 366 277C342 244 303 280 324 308Q322 333 268 320Z" fill="url(#juice-fur)"/>
        <path d="M326 310Q348 328 365 298Q361 263 334 270Q311 277 326 310Z" stroke="none" fill="url(#juice-bib)"/>
        <path d="M322 323L337 349M300 332L308 360" stroke="#de742f" stroke-width="10"/>
      </g>
      <path d="M92 383Q89 263 203 259Q311 268 310 383Z" fill="url(#juice-fur)"/>
    </g>
    <path d="M124 377L141 282L259 280L280 377Z" fill="url(#juice-apron)" stroke="#358475" stroke-width="5"/>
    <path d="M140 366H266" stroke="white" stroke-width="4" stroke-dasharray="6 9"/>

    <g class="head">
      <g transform="rotate(-4 200 186)">
        <path d="M50 159C42 88 45 19 70 20Q104 20 146 72Q200 56 259 72C288 38 331 4 345 31Q362 78 348 160C390 255 311 290 201 290C90 290 10 250 50 159Z"
          fill="url(#juice-fur)" stroke="#a95833" stroke-width="5.5"/>
        <path d="M69 122Q60 34 85 49L122 84Q90 97 69 122ZM279 82Q336 4 329 122Q312 95 279 82Z"
          fill="#ff9687" stroke="#d87347" stroke-width="4"/>
        <path d="M71 88L72 119L96 98L79 100L83 85L75 92Z" fill="#fff5cd"/>
        <path d="M145 75Q153 121 171 112Q177 108 169 69M186 67Q184 133 202 128Q216 128 215 67M234 69Q224 115 237 113Q250 110 257 75"
          fill="#ea8431"/>
        <path d="M54 163Q98 172 84 181L46 184M45 193Q80 191 78 200L48 216M346 162Q309 171 313 182L354 185M356 194Q318 190 322 202L353 214" fill="#e47a30"/>
        <path d="M49 210Q106 196 152 200C183 201 177 164 200 164S217 201 248 200Q304 193 353 210Q339 287 200 287Q69 286 49 210Z" fill="url(#juice-bib)"/>
        <path d="M94 121Q108 105 129 99M141 95l2-1" stroke="#fff0b0" stroke-width="9"/>
        <path d="M120 147Q129 137 143 142M259 142Q277 138 282 147" stroke="#b76534" stroke-width="5"/>
        <use href="#juice-cheek" x="99" y="224"/><use href="#juice-cheek" x="301" y="224"/>
        <path d="M79 219L25 210M78 230L30 242M321 219L375 210M322 230L370 242" stroke="#9d5533" stroke-width="5"/>
        <g class="eyes"><use href="#juice-eye" x="132" y="186"/><use href="#juice-eye" x="268" y="186"/></g>
        <path class="smile" d="M111 191Q129 158 152 189M248 189Q271 158 289 191" stroke="#613131" stroke-width="8"/>
        <g v-if="motion !== 'eating'">
          <path d="M177 218C180 258 219 258 223 218L200 212Z" fill="#932f43" stroke="#743332" stroke-width="4"/>
          <path d="M185 236Q200 226 215 236Q199 254 185 236Z" fill="#ff8e95"/>
          <path d="M169 213Q181 228 200 210Q219 228 231 213" fill="#fff9e8" stroke="#783b36" stroke-width="4.6"/>
        </g>
        <ellipse v-else class="sip" cx="200" cy="226" rx="11" ry="12" fill="#8a4238"/>
        <path d="M190 201Q200 196 210 201Q213 205 200 213Q187 205 190 201Z" fill="#f48176" stroke="#9b4635" stroke-width="3.6"/>

        <g transform="translate(304 98) rotate(12)">
          <path d="M6 6Q-20-37 34-57Q47-15 6 6Q37-39 65-9Q41 23 6 6" fill="url(#leaf)" stroke="#508652" stroke-width="4"/>
          <path v-for="i in 5" :key="i" :transform="'rotate('+i*72+')'" d="M-9 1C-42-47 25-52 13-6L2 2"
            fill="url(#freshRed)" stroke="#bc4441" stroke-width="3.5"/>
          <circle r="16" fill="url(#sunshine)" stroke="#df8531" stroke-width="3"/>
          <path d="M-8-4l5-4" stroke="#fffac7" stroke-width="6"/>
        </g>
      </g>
    </g>

    <path d="M132 281Q198 313 270 278L242 315L267 329L238 337L224 318L195 341L140 303Z"
      fill="url(#freshRed)" stroke="#bf4e38" stroke-width="4.5"/>
    <circle cx="201" cy="315" r="14" fill="url(#sunshine)" stroke="#b36031" stroke-width="3.5"/>
    <path d="M194 311l4-3" stroke="white" stroke-width="4"/>
    <g class="paw">
      <path d="M119 378Q47 364 31 300C21 261 79 245 91 286Q95 295 93 305Q150 316 119 378Z"
        fill="url(#juice-fur)" stroke="#a95833" stroke-width="5"/>
      <path d="M34 299C23 262 84 248 91 291L91 308Q77 338 42 319Z" fill="url(#juice-bib)"/>
      <g transform="translate(63 294) rotate(-18)" fill="#ff8d8a">
        <ellipse cy="10" rx="15" ry="12"/>
        <ellipse cx="-16" cy="-6" rx="5" ry="7"/><ellipse cy="-13" rx="6" ry="7"/><ellipse cx="16" cy="-6" rx="5" ry="7"/>
      </g>
    </g>
    <path d="M254 376C247 318 328 317 323 371Q322 396 283 393Q254 394 254 376Z"
      fill="url(#juice-bib)" stroke="#a95833" stroke-width="5"/>
    <path d="M274 389l1-12M296 389l1-12" stroke="#e0a273" stroke-width="4"/>
  </svg>
</template>

<style scoped>
svg { width: 100%; display: block; }
.head { transform-origin: 50% 72%; animation: curious 4s ease-in-out infinite; }
.tail { transform-origin: 75% 91%; animation: sway 2s ease-in-out infinite alternate; }
.eyes { transform-origin: 50% 46.5%; animation: blink 4.7s infinite; }
.smile, .happy .eyes, .eating .eyes { display: none; }
.happy .smile, .eating .smile { display: block; }
.paw { transform-origin: 27% 92%; animation: paw 6s ease-in-out infinite; }
.waving .paw { animation: wave .24s ease-in-out 5 alternate; }
.happy .head { animation: delight .46s ease-in-out 2; }
.eating .head { animation: taste .36s ease-in-out 3; }
@keyframes curious { 50% { transform: rotate(5deg) translateY(3px); } }
@keyframes sway { to { transform: rotate(11deg); } }
@keyframes blink { 44%, 48%, 82%, 86% { transform: none; } 46%, 84% { transform: scaleY(.06); } }
@keyframes paw { 4%, 12% { transform: rotate(-10deg); } 8%, 16% { transform: rotate(15deg); } 21%, 100% { transform: none; } }
@keyframes wave { from { transform: rotate(-13deg); } to { transform: rotate(26deg); } }
@keyframes delight { 50% { transform: translateY(-10px) rotate(5deg); } }
@keyframes taste { 50% { transform: translateY(5px) scale(.98,.94); } }
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; }
}
</style>
