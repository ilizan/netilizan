<script setup>
import { ref } from 'vue'

const emit = defineEmits(['play'])
const spins = ref(0)
const splashes = ref(0)

function spin() {
  spins.value++
  emit('play', 'tap')
}

function splash() {
  splashes.value++
  emit('play', 'tap')
}
</script>

<template>
  <div class="valley">
    <div class="sky">
      <div class="sun"></div>
      <div v-for="n in 4" :key="n" class="cloud" :class="'cloud-'+n"></div>
      <div class="peaks"></div>
      <button class="mill" aria-label="转一转风车" @click="spin">
        <svg viewBox="0 0 220 250" aria-hidden="true" stroke-linejoin="round">
          <defs>
            <linearGradient id="mill-wall" x2=".95" y2=".2">
              <stop stop-color="#fff8be"/><stop offset=".55" stop-color="#fff1cb"/><stop offset="1" stop-color="#eda562"/>
            </linearGradient>
            <linearGradient id="mill-roof" x2=".9" y2=".3">
              <stop stop-color="#ffb451"/><stop offset=".38" stop-color="#fe5e3a"/><stop offset="1" stop-color="#c9372c"/>
            </linearGradient>
          </defs>
          <ellipse cx="111" cy="231" rx="79" ry="10" fill="#5fa334" opacity=".61"/>
          <path d="M77 118H143L166 228Q110 246 54 228Z" fill="url(#mill-wall)" stroke="#ba7834" stroke-width="4"/>
          <path d="M70 128L110 76L153 129Z" fill="#c57839" opacity=".61"/>
          <path d="M88 233V209A22 22 0 0 1 132 209V233Z" fill="#b45d2c" stroke="#96461c" stroke-width="4"/>
          <circle cx="120" cy="215" r="4" fill="#ffda42"/>
          <circle cx="110" cy="151" r="14" fill="#5cb4d6" stroke="#ad5325" stroke-width="5"/>
          <path d="M110 138V164M97 151H123" stroke="#ffefa4" stroke-width="4"/>
          <path d="M58 121Q100 45 110 49Q123 45 163 121Q117 132 58 121Z" fill="url(#mill-roof)" stroke="#a14925" stroke-width="4"/>
          <g class="rotor">
            <g :key="spins" :class="{ whirl: spins }">
              <g v-for="n in 4" :key="n" :transform="'rotate('+n*90+' 110 109)'">
                <path d="M110 108V12" stroke="#915025" stroke-width="9" stroke-linecap="round"/>
                <path d="M108 19L79 14L82 65L108 71Z" fill="#fffcdd" stroke="#b5672f" stroke-width="4"/>
                <path d="M81 27L108 32M81 42L107 47M82 57L108 62" stroke="#ed9a52" stroke-width="4"/>
              </g>
              <circle cx="110" cy="109" r="15" fill="#ffcc3d" stroke="#94451e" stroke-width="5"/>
              <circle cx="110" cy="109" r="7" fill="#f97733"/>
            </g>
          </g>
        </svg>
      </button>
    </div>
    <div class="water">
      <div v-for="n in 25" :key="n" class="ripple" :style="{
        left: 9+(n*47)%81+'%', top: 21+(n*31)%76+'%', width: 1+(n%5)+'%', animationDelay: -n*.61+'s',
      }"></div>
      <div class="bank"></div>
      <div class="bank right"></div>
      <svg class="bridge" viewBox="0 0 900 370" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="train-arch" x2="1" y2="0">
            <stop stop-color="#a24c25"/><stop offset=".36" stop-color="#ffc977"/><stop offset=".78" stop-color="#ffb85d"/><stop offset="1" stop-color="#c77632"/>
          </linearGradient>
        </defs>
        <path d="M29 37V331H137Q163 124 450 124Q724 124 766 331H870V36Z" fill="#944526"/>
        <path d="M30 37V303H109Q148 75 450 75Q752 75 791 303H870V36Z" fill="url(#train-arch)" stroke="#a25527" stroke-width="8"/>
        <path d="M10 276H146V352H10ZM754 276H890V352H754Z" fill="#bc6927" stroke="#934724" stroke-width="7"/>
        <path d="M10 282H146V318H10ZM754 282H890V318H754Z" fill="#ffd174"/>
      </svg>
      <button aria-label="点一下小黄鸭" class="duck" @click="splash">
        <svg viewBox="0 0 140 114" aria-hidden="true">
          <defs>
            <linearGradient id="train-duck" x2=".36" y2="1">
              <stop stop-color="#fffabe"/><stop offset=".57" stop-color="#ffed45"/><stop offset="1" stop-color="#ffa620"/>
            </linearGradient>
          </defs>
          <ellipse cx="70" cy="96" rx="63" ry="10" fill="#338bb5" opacity=".52" stroke="white" stroke-width="4"/>
          <g :key="splashes" :class="{ hop: splashes }">
            <path d="M13 55Q28 68 52 60Q44 29 68 17Q101 3 111 34Q117 47 105 59Q121 83 91 94Q22 106 13 55Z" fill="url(#train-duck)" stroke="#ba6228" stroke-width="4"/>
            <path d="M39 67Q75 50 80 73Q77 89 57 83Q39 77 39 67Z" fill="#ffdd39" stroke="#ef9828" stroke-width="4"/>
            <circle cx="94" cy="36" r="6.5" fill="#442619"/>
            <circle cx="96" cy="34" r="2.6" fill="white"/>
            <path d="M104 44Q115 36 131 49Q123 60 107 56Z" fill="#ff8334" stroke="#c45f27" stroke-width="3"/>
            <ellipse cx="83" cy="50" rx="8" ry="4" fill="#ff9773"/>
          </g>
        </svg>
      </button>
    </div>
    <svg class="garden" viewBox="0 0 450 320" aria-hidden="true">
      <defs>
        <linearGradient id="train-leaf" x2=".4" y2="1"><stop stop-color="#b1ed45"/><stop offset="1" stop-color="#089262"/></linearGradient>
        <g id="train-blossom">
          <circle v-for="n in 6" :key="n" cx="0" cy="-21" r="15" fill="#fffcea" :transform="'rotate('+n*60+')'"/>
          <circle r="15" fill="#ffbc31" stroke="#f9952d" stroke-width="3"/>
          <ellipse rx="7" ry="3" fill="#ffef6e" cy="-7"/>
        </g>
        <g id="train-garden">
          <path d="M-10 75Q124 32 140 177Q228 111 254 254Q334 196 385 331H-10Z" fill="#369b36"/>
          <path d="M0 96Q137 67 107 232Q160 152 195 191Q228 209 186 273Q287 203 325 337H0Z" fill="url(#train-leaf)"/>
          <path d="M83 205Q55 138 27 133M33 276Q138 285 165 230M191 323Q233 288 283 292" fill="none" stroke="#39a640" stroke-width="9" stroke-linecap="round"/>
          <g transform="translate(68 124) rotate(-13)" stroke-width="6">
            <rect x="-26" y="0" width="52" height="76" rx="24" fill="#fff5ce" stroke="#ba753a"/>
            <path d="M-70 15Q-60 -55 0 -60Q51 -60 70 12Q69 33 0 29Q-67 32 -70 15Z" fill="#fc5942" stroke="#be4925"/>
            <g fill="#fff4dc"><circle cx="-33" cy="-10" r="15"/><circle cx="11" cy="-30" r="12"/><circle cx="39" cy="0" r="10"/></g>
          </g>
          <use href="#train-blossom" x="132" y="225"/>
          <use href="#train-blossom" transform="translate(204 254) scale(.69)"/>
          <use href="#train-blossom" transform="translate(72 267) scale(.76)"/>
        </g>
      </defs>
      <use href="#train-garden"/>
    </svg>
    <svg class="garden right" viewBox="0 0 450 320" aria-hidden="true"><use href="#train-garden"/></svg>
  </div>
</template>

<style scoped>
.valley { position:absolute; inset:0; pointer-events:none; }
.valley button { pointer-events:auto; }
.sky {
  height:var(--rail);
  position:relative;
  background:linear-gradient(#55c9fa,#99ecff 52%,#fff4b5 97%);
}
.sun {
  width:calc(11 * var(--u)); aspect-ratio:1; position:absolute; top:20%; left:12%;
  background:radial-gradient(circle at 40% 31%, #fff7a8, #ffd435 70%);
  border:.4em solid #fff8bf;
  border-radius:50%; box-shadow:0 0 0 1vw #fff9ab55,0 0 5vw 2vw #fff8c788;
}
.cloud {
  width:calc(19 * var(--u)); height:calc(3.3 * var(--u)); border-radius:6vw;
  position:absolute; background:#fffef7; top:27%; left:6%;
  box-shadow:inset 0 -.65vw #e6f7fe;
  animation: float 7s ease-in-out infinite alternate;
}
.cloud::before, .cloud::after {
  content:""; position:absolute; width:39%; aspect-ratio:1.2; border-radius:50% 50% 0 0;
  bottom:30%; left:17%; background:#fffef7;
}
.cloud::after { width:32%; left:48%; }
.cloud-1 { top:46%; left:-4%; }
.cloud-2 { left:25%; top:43%; scale:.72; animation-delay:-4s; }
.cloud-3 { left:62%; top:52%; scale:.81; animation-delay:-6s; }
.cloud-4 { left:77%; top:29%; animation-delay:-3s; }
.peaks {
  position:absolute; bottom:0; left:50%; transform:translateX(-50%);
  width:max(100%, 119dvh); height:100%; background:url('./art/valley.svg') center bottom / 100% 100%;
}
.mill { position:absolute; right:8%; bottom:4%; width:calc(17 * var(--u)); }
.rotor, .whirl { transform-origin:110px 109px; }
.rotor { animation:spin 12s linear infinite; }
.whirl { animation:spin 1.5s ease-out; }
.water {
  position:absolute; inset:var(--rail) 0 0;
  background:linear-gradient(#096590 0%, #14a9c4 40%, #33d3e4 63%, #63dfda 85%, #22bfc8);
}
.ripple {
  position:absolute; height:calc(.32 * var(--u)); border-radius:10px; background:#dffef8;
  animation:ripple 2.3s ease-in-out infinite alternate;
}
.bank {
  position:absolute; left:0; top:-2%;
  width:calc(50% - 1.34 * var(--bay)); height:79%;
  background:url('./art/bank.svg') 0 0 / 100% 100%;
}
.bridge {
  position:absolute; top:calc(var(--bay) * .84);
  width:calc(var(--bay) * 3.24); height:calc(1.1 * var(--bay));
  left:50%; transform:translateX(-50%);
}
.duck {
  position:absolute; left:50%; width:calc(8 * var(--u));
  bottom:8%; transform:translateX(-50%);
  animation:paddle 4s ease-in-out infinite alternate;
}
.hop { animation:hop 1s; transform-origin:bottom; }
.garden { position:absolute; width:calc(24 * var(--u)); bottom:-1%; left:0; }
.right { left:auto; right:0; transform:scaleX(-1); }
.garden.right { width:calc(21 * var(--u)); bottom:-1.5%; }
@media (max-aspect-ratio: 1/1) {
  .mill { width:23vw; right:4%; bottom:2%; }
  .sun { width:14vw; left:12%; top:31%; }
  .cloud { width:28vw; height:5vw; }
  .garden { bottom:0; }
  .garden.right { bottom:0; }
}
@media (max-aspect-ratio: 4/5) {
  .duck { bottom:42%; width:12vw; }
  .mill { width:27vw; }
  .bank { height:67%; }
}
@media (max-aspect-ratio: 3/5) {
  .mill { width:30vw; }
  .sun { width:18vw; top:35%; }
  .duck { bottom:44%; width:15vw; }
  .garden, .garden.right { width:38vw; }
  .cloud-4 { top:35%; }
}
@keyframes float { to { transform:translateX(16%); } }
@keyframes spin { to { transform:rotate(360deg); } }
@keyframes ripple { from { opacity:.17; transform:scale(.68,1); } to { opacity:.82; transform:translateX(55%) scale(1.3,1); } }
@keyframes paddle { to { margin-left:5%; margin-bottom:1%; } }
@keyframes hop { 32% { transform:translateY(-30%) rotate(12deg); } 58% { transform:translateY(1%) rotate(-7deg); } 78% { transform:translateY(-13%); } }
</style>
