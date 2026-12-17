<script setup>
defineProps({ view: String })
</script>

<template>
  <div class="stand" aria-hidden="true">
    <div class="view" :style="{ backgroundImage: 'url(' + view + ')' }"></div>
    <div class="counter"></div>
    <svg class="awning" width="100%" height="100%">
      <defs>
        <linearGradient id="fold" x2="0" y2="1">
          <stop stop-color="#fff" stop-opacity=".3"/><stop offset=".47" stop-color="#fff" stop-opacity=".04"/>
          <stop offset=".51" stop-color="#fff" stop-opacity=".57"/><stop offset=".54" stop-color="#fff" stop-opacity=".2"/>
          <stop offset="1" stop-color="var(--outline)" stop-opacity=".2"/>
        </linearGradient>
        <g id="flap">
          <path d="M0 0H103V55C103 115 0 115 0 55Z"/>
          <path d="M0 0H103V55C103 115 0 115 0 55Z" fill="url(#fold)"/>
          <path d="M0 55C0 115 103 115 103 55" stroke="var(--outline)" stroke-width="3" opacity=".48" fill="none"/>
          <path d="M7 60C14 101 89 101 96 60" stroke="#fff" stroke-width="4" opacity=".79" fill="none" stroke-dasharray="7 6"/>
        </g>
        <pattern id="stripes" patternUnits="userSpaceOnUse" width="204" height="105">
          <use href="#flap" fill="var(--stripe)"/>
          <use href="#flap" x="102" fill="#fff4bb"/>
        </pattern>
      </defs>
      <svg width="100%" height="100%" viewBox="0 0 1 105" overflow="visible" preserveAspectRatio="xMidYMid meet">
        <rect x="-5000" width="10000" height="105" fill="url(#stripes)"/>
      </svg>
    </svg>
    <i v-for="n in 4" :key="n"></i>
  </div>
</template>

<style scoped>
.stand { position:absolute; inset:0; overflow:hidden; pointer-events:none; }
.view {
  position:absolute; inset:0 0 auto; height:var(--horizon);
  background-position:center bottom;
  background-size:100% 100%;
}
.awning { position:absolute; top:0; height:14%; filter:drop-shadow(0 .9dvh .15dvh #99454b26); }
.counter {
  position:absolute; inset:var(--horizon) 0 0;
  background:var(--cloth);
  border-top:.6dvh solid var(--outline);
  box-shadow:inset 0 .7dvh #fffde6, inset 0 1.3dvh var(--edge), inset 0 2.9dvh 2dvh #ac653727;
}
i {
  position:absolute; width:min(2.7vw,4dvh); aspect-ratio:.74;
  left:calc(50% + min(21vw,30dvh)); top:35%; background:#fffdf4;
  clip-path:polygon(50% 0,62% 35%,100% 50%,62% 65%,50% 100%,38% 65%,0 50%,38% 35%);
  animation:blink 1.7s infinite alternate;
}
i:nth-of-type(2) { left:calc(50% + min(24vw,35dvh)); top:41%; animation-delay:-1.15s; width:2dvh; }
i:nth-of-type(3) { left:calc(50% - min(20vw,29dvh)); top:29%; animation-delay:-.62s; }
i:nth-of-type(4) { left:calc(50% - min(24vw,34dvh)); top:60%; animation-delay:-.86s; width:2.4dvh; }
@keyframes blink { from { scale:.5; opacity:.35; } to { scale:1.18; } }
@media (max-aspect-ratio: 6/5) {
  .view { background-size:125% 100%; background-position:81% bottom; }
}
@media (max-aspect-ratio: 4/5) {
  .view { background-size:max(152%, 100dvh) 100%; background-position:86% bottom; }
  .awning { height:10%; }
}
</style>
