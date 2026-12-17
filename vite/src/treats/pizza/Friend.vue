<script setup>
defineProps({ motion: { type: String, default: '' } })
</script>

<template>
  <svg viewBox="0 0 400 400" aria-hidden="true" :class="motion" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <radialGradient id="panda-black" cx=".38" cy=".22" r=".84">
        <stop stop-color="#625475"/><stop offset=".65" stop-color="#39354f"/><stop offset="1" stop-color="#282139"/>
      </radialGradient>
      <radialGradient id="panda-fur" cx=".47" cy=".35" r=".68">
        <stop stop-color="#fff"/><stop offset=".7" stop-color="#fffdf1"/><stop offset="1" stop-color="#ffd6b1"/>
      </radialGradient>
      <linearGradient id="panda-red" x2=".2" y2="1">
        <stop stop-color="#ff9d87"/><stop offset=".4" stop-color="#ff5e4b"/><stop offset="1" stop-color="#c83239"/>
      </linearGradient>
      <linearGradient id="panda-mint" x2="0" y2="1">
        <stop stop-color="#a7f596"/><stop offset="1" stop-color="#39b580"/>
      </linearGradient>
      <radialGradient id="panda-blush">
        <stop stop-color="#ff7676"/><stop offset=".6" stop-color="#ffa487"/><stop offset="1" stop-color="#ffbec1" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="panda-iris" x2="0" y2="1">
        <stop offset=".43" stop-color="#231837"/><stop offset="1" stop-color="#a76539"/>
      </linearGradient>
      <linearGradient id="panda-wood" x2=".8" y2=".4">
        <stop stop-color="#ffce7a"/><stop offset=".5" stop-color="#ffad40"/><stop offset="1" stop-color="#d87930"/>
      </linearGradient>
      <g id="panda-ear">
        <circle r="48" fill="url(#panda-black)" stroke="#30233c" stroke-width="5"/>
        <circle r="29" fill="#be7584" stroke="#261e38" stroke-width="4"/>
        <path d="M-33 -18Q-22 -36 -4 -36" stroke="#bfa9be" stroke-width="7" opacity=".65"/>
      </g>
      <g id="panda-patch">
        <ellipse rx="38" ry="49" fill="url(#panda-black)" stroke="#382438" stroke-width="3"/>
        <path d="M-26 -18Q-19 -35 -7 -36" stroke="#8a7c91" stroke-width="5"/>
      </g>
      <g id="panda-eye">
        <ellipse rx="21" ry="24" fill="#fffdee"/>
        <ellipse cx="2" cy="-1" rx="18" ry="22" fill="url(#panda-iris)"/>
        <ellipse cx="-5" cy="-9" rx="7" ry="8" fill="white"/>
        <circle cx="11" cy="0" r="4" fill="white"/>
        <path d="M-5 13q7 4 13 0" stroke="#ffc969" stroke-width="4"/>
      </g>
      <g id="panda-cheek">
        <ellipse rx="34" ry="22" fill="url(#panda-blush)"/>
        <path d="M-9 -3l-3 7m12-7-3 7m12-7-3 7" stroke="#ec6765" stroke-width="3"/>
      </g>
    </defs>

    <!-- Jacket, apron and the two tails of the neckerchief. -->
    <path d="M78 359Q82 259 181 254Q294 247 323 350C318 406 78 403 78 359Z"
      fill="url(#panda-fur)" stroke="#935650" stroke-width="5"/>
    <path d="M109 378Q115 329 137 276L265 278Q289 330 287 378Q223 398 109 378Z"
      fill="url(#panda-mint)" stroke="#237765" stroke-width="4"/>
    <path d="M130 370Q173 378 236 373" stroke="#c6ffca" stroke-width="4" stroke-dasharray="7 9"/>
    <path d="M116 268Q126 314 183 315L167 353L197 340L208 359L225 347L254 352L223 313Q280 307 286 261Z"
      fill="url(#panda-red)" stroke="#ab392f" stroke-width="4"/>
    <path d="M182 320L151 308M210 320L239 309" stroke="#af3934" stroke-width="5"/>
    <rect x="181" y="293" width="39" height="36" rx="15" fill="url(#panda-red)" stroke="#a6382e" stroke-width="4"/>
    <path d="M191 309l11-4" stroke="#ffb599" stroke-width="6"/>

    <g class="head">
      <g transform="rotate(-4 200 200)">
        <use href="#panda-ear" x="86" y="118"/>
        <use href="#panda-ear" x="309" y="118"/>
        <path d="M52 195C58 111 122 77 199 77C283 77 343 116 350 195C372 286 284 302 199 302C108 302 29 279 52 195Z"
          fill="url(#panda-fur)" stroke="#7e4b43" stroke-width="5"/>
        <path d="M66 188Q72 152 104 132" stroke="white" stroke-width="11"/>
        <use href="#panda-patch" transform="translate(127 189) rotate(34)"/>
        <use href="#panda-patch" transform="translate(273 189) rotate(-34)"/>
        <g class="eyes">
          <use href="#panda-eye" x="137" y="189"/>
          <use href="#panda-eye" x="263" y="189"/>
        </g>
        <path class="smile" d="M119 193q17-23 34 0m92 0q17-23 34 0" stroke="#fffceb" stroke-width="7"/>
        <use href="#panda-cheek" x="112" y="236"/><use href="#panda-cheek" x="288" y="236"/>
        <path d="M183 209C183 196 217 196 217 209Q201 231 183 209Z" fill="#3a293c"/>
        <path d="M191 206h7" stroke="#aa8393" stroke-width="4"/>
        <g class="mouth">
          <path d="M175 224Q201 235 225 224C221 272 179 272 175 224Z" fill="#912537" stroke="#502036" stroke-width="4"/>
          <path d="M185 247Q201 233 215 247Q201 266 185 247Z" fill="#ff9286"/>
        </g>
        <path d="M169 222Q182 235 200 219Q217 235 231 222" fill="#fff8ed" stroke="#502e30" stroke-width="4.4"/>

        <!-- The toque has an Italian band and a little tomato pin. -->
        <g transform="rotate(10 220 104)">
          <path d="M114 95C68 71 93 17 138 30C159 -6 218 2 232 32C269 1 314 42 300 72Q295 88 278 94L271 117L119 125Z"
            fill="url(#panda-fur)" stroke="#935650" stroke-width="5"/>
          <path d="M131 47Q133 67 153 78M241 76Q256 67 259 49M199 69V50" stroke="#ffdbc0" stroke-width="6"/>
          <path d="M156 35Q172 14 201 25" stroke="#fff" stroke-width="9"/>
          <path d="M111 94Q109 85 121 82Q201 67 278 82Q288 86 284 96L276 128Q205 109 120 128Z"
            fill="url(#panda-fur)" stroke="#935650" stroke-width="4"/>
          <path d="M119 102Q157 96 173 96L174 110Q149 110 123 115Z" fill="#4dba78"/>
          <path d="M222 96Q258 97 278 102L275 116Q248 111 221 110Z" fill="#fc5248"/>
          <path d="M199 88C170 80 173 121 199 119C224 122 229 81 199 88Z" fill="url(#panda-red)" stroke="#bc3d2c" stroke-width="3"/>
          <path d="M198 86Q189 77 180 81L192 88L186 93L198 90L201 96L204 90L215 92L208 86L216 81L203 84L206 77L201 76Z" fill="#85d44c" stroke="#338258" stroke-width="2.5"/>
          <path d="M186 101l2-4" stroke="#ffe3bf" stroke-width="5"/>
        </g>
      </g>
    </g>

    <g class="paw">
      <path d="M123 357Q106 388 65 357C7 321 14 243 56 242Q98 238 95 290Q142 326 123 357Z"
        fill="url(#panda-black)" stroke="#2a2336" stroke-width="5"/>
      <g transform="translate(59 279) rotate(-16)" fill="#ff9e91">
        <ellipse cy="12" rx="19" ry="15"/>
        <ellipse cy="-13" rx="6" ry="8"/><ellipse cx="-17" cy="-6" rx="5" ry="7"/><ellipse cx="17" cy="-6" rx="5" ry="7"/>
      </g>
    </g>
    <g class="spoon">
      <path d="M277 369L327 278C306 264 322 220 349 216C384 209 394 244 373 268Q362 282 344 283L302 377Q284 397 277 369Z"
        fill="url(#panda-wood)" stroke="#934021" stroke-width="5"/>
      <ellipse cx="352" cy="247" rx="17" ry="24" transform="rotate(36 352 247)" fill="#cd6422" stroke="#ffcd76" stroke-width="3"/>
      <path d="M342 244Q345 236 352 234M300 348L328 293" stroke="#ffdb98" stroke-width="5"/>
      <path d="M260 345C267 312 334 305 337 345C342 399 253 397 260 345Z" fill="url(#panda-black)" stroke="#2a2336" stroke-width="5"/>
      <path d="M268 368L279 356M286 380L296 365" stroke="#1f1930" stroke-width="4"/>
    </g>
  </svg>
</template>

<style scoped>
svg { display: block; width: 100%; overflow: visible; }
.head { transform-origin: 200px 290px; animation: nod 4.8s ease-in-out infinite; }
.eyes { transform-origin: 200px 189px; animation: blink 5.1s infinite; }
.smile, .happy .eyes, .eating .eyes { display: none; }
.happy .smile, .eating .smile { display: block; }
.paw { transform-origin: 102px 350px; animation: greet 7s ease-in-out infinite; }
.spoon { transform-origin: 292px 365px; animation: stir 5s ease-in-out infinite; }
.waving .paw { animation: wave .26s 4 ease-in-out alternate; }
.happy .head { animation: hop .48s ease-in-out 2; }
.eating .head { animation: chew .38s 3; }
.eating .mouth { transform-origin: 200px 226px; animation: munch .38s 3; }
@keyframes nod { 50% { transform: rotate(5deg) translateY(4px); } }
@keyframes blink { 0%, 56%, 60%, 100% { transform: scaleY(1); } 58% { transform: scaleY(.05); } }
@keyframes greet { 5%, 15% { transform: rotate(-12deg); } 10%, 20% { transform: rotate(6deg); } 25%, 100% { transform: none; } }
@keyframes wave { to { transform: rotate(-23deg) translateY(-10px); } }
@keyframes stir { 48%, 79% { transform: none; } 65% { transform: rotate(-6deg) translateY(6px); } }
@keyframes hop { 50% { transform: translateY(-13px) rotate(4deg); } }
@keyframes chew { 50% { transform: scale(1.04,.94); } }
@keyframes munch { 50% { transform: scale(.7,.1); } }
@media (prefers-reduced-motion: reduce) { svg * { animation: none !important; } }
</style>
