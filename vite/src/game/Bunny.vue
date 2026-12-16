<script setup>
defineProps({ happy: Boolean, eating: Boolean, waving: Boolean })
</script>

<template>
  <svg viewBox="0 0 380 435" fill="none" aria-hidden="true" :class="{ happy, eating, waving }"
    stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <radialGradient id="fur" cx=".42" cy=".32" r=".68">
        <stop stop-color="#fffefa"/><stop offset=".74" stop-color="#fff8ed"/>
        <stop offset="1" stop-color="#ffd8c1"/>
      </radialGradient>
      <linearGradient id="innerEar" x2="0" y2="1">
        <stop stop-color="#ff9eaa"/><stop offset="1" stop-color="#ffded1"/>
      </linearGradient>
      <radialGradient id="iris" cx=".5" cy=".95" r=".84">
        <stop stop-color="#d47739"/><stop offset=".5" stop-color="#854022"/>
        <stop offset="1" stop-color="#4c2424"/>
      </radialGradient>
      <radialGradient id="blush">
        <stop stop-color="#ff8492"/><stop offset=".65" stop-color="#ff9a98" stop-opacity=".75"/>
        <stop offset="1" stop-color="#ffb09e" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="bowRed" x2=".18" y2="1">
        <stop stop-color="#ffa6bc"/><stop offset=".48" stop-color="#ff6586"/>
        <stop offset="1" stop-color="#ea4358"/>
      </linearGradient>
      <linearGradient id="hat" x2="0" y2="1">
        <stop stop-color="white"/><stop offset=".75" stop-color="#fffaf4"/>
        <stop offset="1" stop-color="#ffe2d1"/>
      </linearGradient>
      <g id="bunEye">
        <path d="M-12-10q-8-1-10-8" stroke="#814333" stroke-width="4.6"/>
        <ellipse rx="16" ry="21" fill="url(#iris)" stroke="#643930" stroke-width="2.6"/>
        <ellipse cx="-5" cy="-8" rx="6.5" ry="7.5" fill="#fff"/>
        <circle cx="7" cy="4" r="3.4" fill="#fff"/>
        <path d="M-4 14q4 3 9 0" stroke="#ffca7b" stroke-width="3"/>
      </g>
      <g id="bunCheek">
        <ellipse rx="42" ry="28" fill="url(#blush)"/>
        <path d="M-12-3l-3 7m13-7-3 7m13-7L5 4" stroke="#ed746f" stroke-width="3"/>
      </g>
      <g id="bunRibbon" stroke="#bd5052" stroke-width="3.5">
        <path d="M0 2C-38-31-52-31-53 2Q-55 36-4 10L14 13Q62 35 55-4Q53-37 0 2Z" fill="url(#bowRed)"/>
        <path d="M-30-3l24 9 27-9" stroke="#bb4656" stroke-width="4"/>
        <rect x="-13" y="-10" rx="10" width="28" height="29" fill="url(#bowRed)"/>
        <path d="M-44-9q0-9 10-5M31-12q8-6 13 2M-5-1h7" stroke="#ffe2e4" stroke-width="5"/>
      </g>
    </defs>
    <path d="M95 410Q95 290 201 294Q305 288 319 410Z" fill="url(#fur)" stroke="#b96b4b" stroke-width="5"/>
    <path d="M114 409Q127 316 166 308L260 332Q280 347 284 410" fill="#ff8ba4" stroke="#c75a56" stroke-width="4"/>
    <path d="M134 405Q134 385 155 365Q214 391 252 368Q270 389 268 407" fill="#fff5e4"/>
    <g class="head">
      <g transform="rotate(-7 204 224)">
        <g class="ears" stroke="#b96b4b" stroke-width="5" fill="url(#fur)">
          <path d="M101 203C31 149 4 54 42 40C99 16 158 132 150 188"/>
          <path d="M240 171C232 76 307 8 332 53C353 90 301 171 277 199"/>
          <g fill="url(#innerEar)" stroke="#ffb3a1" stroke-width="2">
            <path d="M108 169C53 136 30 63 54 62C80 58 116 127 120 165Z"/>
            <path d="M256 161C262 99 308 49 318 68C327 89 297 147 268 175Z"/>
          </g>
        </g>
        <path d="M59 233C62 167 113 132 192 132C277 132 333 172 333 242C364 307 298 350 203 350C102 350 21 318 59 233Z"
          fill="url(#fur)" stroke="#b96b4b" stroke-width="5"/>
        <path d="M73 218Q92 173 142 166" stroke="white" stroke-width="12" opacity=".9"/>
        <g transform="translate(207 352) scale(.91)"><use href="#bunRibbon"/></g>
        <use href="#bunCheek" x="109" y="286"/><use href="#bunCheek" x="292" y="286"/>
        <g class="eyes">
          <use href="#bunEye" x="137" y="249"/>
          <use href="#bunEye" transform="translate(264 249) scale(-1 1)"/>
        </g>
        <g class="smile" stroke="#743b33" stroke-width="7">
          <path d="M118 254q16-28 35 0M246 254q16-28 35 0"/>
        </g>
        <path d="M179 278Q201 293 224 278C221 324 182 320 179 278Z" fill="#a4493e" stroke="#7f4132" stroke-width="4"/>
        <path d="M188 300q13-9 26 0q-12 18-26 0" fill="#ff8593"/>
        <path d="M174 276Q183 289 201 273Q216 289 228 276" fill="#fff5eb" stroke="#894630" stroke-width="4"/>
        <path d="M193 262q8-5 16 0q2 6-8 11q-10-5-8-11" fill="#ae6048"/>
        <g transform="rotate(-6 170 131)" stroke="#ba7457" stroke-width="4">
          <path d="M111 134C63 125 69 55 117 58C127 4 207 4 218 54C270 37 299 110 248 132L242 157L111 162Z" fill="url(#hat)"/>
          <path d="M144 113q-19-9-22-27M211 113q21-11 21-34" stroke="#ffdcca" stroke-width="6"/>
          <path d="M107 132Q103 120 118 117Q175 105 243 116Q257 118 253 135L248 157Q183 146 115 164Z" fill="url(#hat)"/>
          <path d="M119 150Q171 137 246 146" stroke="#ff8fa7" stroke-width="9"/>
          <path d="M177 137c-22-14-1-26 5-15c8-13 26 1 5 15l-5 4Z" stroke="#d24c59" stroke-width="2.4" fill="#ff7690"/>
        </g>
        <g transform="translate(292 166) rotate(25) scale(.79)"><use href="#bunRibbon"/></g>
      </g>
    </g>
    <g class="paw" stroke="#b96b4b" stroke-width="4.5">
      <path d="M110 397Q38 391 26 316C17 272 68 255 84 301Q88 311 86 316C114 318 133 371 110 397Z" fill="url(#fur)"/>
      <g fill="#ffa1a1" stroke="none" transform="translate(63 315) rotate(-25)">
        <ellipse cy="11" rx="14" ry="11"/><ellipse cx="-13" cy="-4" rx="4" ry="6"/>
        <ellipse cy="-10" rx="4" ry="6"/><ellipse cx="13" cy="-4" rx="4" ry="6"/>
      </g>
    </g>
    <path d="M250 391C252 353 319 348 323 389C324 429 245 424 250 391Z" fill="url(#fur)" stroke="#b96b4b" stroke-width="4.5"/>
    <path d="M270 413l1-10m19 11 1-9" stroke="#e7aa88" stroke-width="3.6"/>
  </svg>
</template>

<style scoped>
svg { display: block; overflow: visible; width: 100%; }
.head { transform-origin: 52% 78%; animation: nod 4s ease-in-out infinite; }
.eyes { transform-origin: 50% 57%; animation: blink 5s infinite; }
.smile, .happy .eyes, .eating .eyes { display: none; }
.happy .smile, .eating .smile { display: block; }
.paw { transform-origin: 27% 88%; animation: hello 6s ease-in-out infinite; }
.waving .paw { animation: wave .34s ease-in-out 4 alternate; }
.eating .head { animation: chew .32s ease-in-out 4; }
.happy .head { animation: bounce .52s ease-in-out 2; }
@keyframes blink { 0%, 48%, 52%, 100% { transform: scaleY(1); } 50% { transform: scaleY(.05); } }
@keyframes nod { 50% { transform: rotate(3deg) translateY(4px); } }
@keyframes hello { 6%, 16% { transform: rotate(-12deg); } 11%, 21% { transform: rotate(8deg); } 26%, 100% { transform: none; } }
@keyframes wave { to { transform: rotate(-22deg); } }
@keyframes chew { 50% { transform: translateY(10px) scaleY(.93); } }
@keyframes bounce { 50% { transform: translateY(-12px) rotate(5deg); } }
</style>
