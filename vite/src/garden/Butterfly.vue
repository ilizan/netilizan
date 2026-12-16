<script setup>
defineProps({
  left: { type: String, default: 'pearl' },
  right: String,
  result: String,
})
</script>

<template>
  <svg viewBox="-286 -202 572 410" class="butterfly" aria-hidden="true">
    <g v-for="(side,i) of [-1,1]" :key="side" :transform="'scale('+side+' 1)'">
      <g class="wing">
        <use :href="'#wing-'+(i===0 ? left : right || left)" />
        <use v-if="result" :href="'#wing-'+result" class="tint"/>
      </g>
    </g>
    <use href="#thorax"/>
  </svg>
</template>

<style scoped>
.butterfly { display:block; width:100%; overflow:visible; pointer-events:none; }
.wing { transform-origin:0 0; animation: flutter 3.4s ease-in-out infinite; }
.tint { animation:tint .8s ease-out both; }
@keyframes flutter {
  0%,48%,100% { transform:scaleX(1) skewY(0deg); }
  25% { transform:scaleX(.89) skewY(-4deg); }
  69% { transform:scaleX(.8) skewY(-6deg); }
  87% { transform:scaleX(.96) skewY(-1deg); }
}
@keyframes tint { from { opacity:0; } 64% { opacity:1; filter:brightness(1.25); } }
@media (prefers-reduced-motion:reduce) { .wing, .tint { animation:none; } }
</style>
