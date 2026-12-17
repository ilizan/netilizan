<script setup>
import { flavors } from './recipe.js'
defineProps({ name: { type: String, required: true }, progress: { type: Number, default: 0 } })

const sprinkles = ['#f9417a', '#ffb620', '#29d5ac', '#a36afe', '#fff5c4']
</script>

<template>
  <svg viewBox="0 0 100 100" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g v-if="flavors[name]">
      <path d="M8 64C1 42 16 8 46 7Q68 4 80 20Q97 37 92 62C105 72 90 88 80 85Q76 96 59 91Q49 98 36 91Q23 97 18 86Q-4 84 8 64Z"
        :fill="'url(#ice-'+name+')'" :stroke="flavors[name][3]" stroke-width="2.4"/>
      <path d="M10 61Q13 74 24 72Q29 80 41 77Q58 87 72 71Q83 72 91 59Q95 39 82 25Q88 54 63 63Q41 74 10 61"
        :fill="flavors[name][2]" opacity=".65"/>
      <path d="M15 71Q20 64 30 66M28 81Q34 76 40 80M46 86Q53 79 59 83M64 81Q70 75 77 76M82 71Q86 65 90 70"
        :stroke="flavors[name][0]" stroke-width="3" opacity=".8"/>
      <path d="M16 45Q18 27 35 20M43 17L47 16M21 52V55" stroke="white" stroke-width="5.2" opacity=".78"/>
      <path d="M41 27Q55 19 68 26M27 48Q30 40 39 37M50 62Q64 63 74 52" :stroke="flavors[name][0]" stroke-width="2.3" opacity=".64"/>
      <g :fill="flavors[name][4]">
        <path d="M35 55l5-3 2 5-5 1ZM71 35l5 2-3 4-4-1ZM51 35l5 3-3 3-5-2ZM20 56l4-1 1 4-4 1Z"/>
        <circle cx="27" cy="36" r="1.6"/><circle cx="62" cy="49" r="2"/>
        <circle cx="57" cy="68" r="1.8"/><circle cx="79" cy="52" r="1.6"/>
      </g>
      <g v-if="progress >= 1" class="fudge">
        <path d="M9 45C11 20 30 6 49 6Q87 5 92 44Q92 52 86 50Q82 46 80 53L79 64C77 73 69 70 69 62L68 49Q68 42 62 46Q54 52 49 45Q43 38 42 48L41 53C40 61 32 61 31 54L30 43Q29 38 24 40L20 42C16 46 20 62 13 60Q7 60 9 45Z"
          stroke="#6d3426" stroke-width="1.8" fill="url(#ice-fudge)"/>
        <path d="M18 33Q23 22 33 18M40 15L46 14M73 51V59" stroke="#f5b492" stroke-width="3"/>
      </g>
      <path v-if="progress >= 2" class="sauce" pathLength="1" stroke="#fff7df" stroke-width="4.2"
        d="M13 43Q37 35 52 17Q61 8 56 20L45 34Q40 43 54 35L70 25Q77 22 74 28L68 36Q62 44 73 41L86 37"/>
      <g v-if="progress >= 3" class="candy">
        <path v-for="i in 18" :key="i" :stroke="sprinkles[i%5]" stroke-width="3"
          :transform="'translate('+(25+i*19%50)+' '+(16+i*7%23)+') rotate('+(i*113)+')'" d="M-1.8 0H1.8"/>
      </g>
    </g>
    <g v-else-if="name === 'wafer'" transform="rotate(18 50 50)" stroke="#b3662b">
      <rect x="24" y="6" width="52" height="88" rx="6" fill="#d38a3c" stroke-width="3"/>
      <rect x="24" y="6" width="48" height="84" rx="5" fill="#ffdc85" stroke-width="2"/>
      <g v-for="i in 6" :key="i" :transform="'translate(28 '+(10 + (i-1)*12.8)+')'" stroke-width="1">
        <path v-for="x in [0,14,28]" :key="x" :transform="'translate('+x+' 0)'"
          d="M1 1H11V11H1Z" fill="#edab53" stroke="#bd7134"/>
        <path d="M1 11H11V1M15 11H25V1M29 11H39V1" stroke="#fff0ac" stroke-width="2"/>
      </g>
    </g>
    <use v-else :href="'#piece-' + name" />
  </svg>
</template>

<style scoped>
.fudge { transform-origin: 50% 10%; animation: drizzle .47s cubic-bezier(.22,1.38,.56,1); }
.sauce { stroke-dasharray: 1; animation: pipe .48s ease-out; }
.candy { animation: sprinkle .35s ease-out; }
@keyframes drizzle { from { transform: scale(.2, .08); } }
@keyframes pipe { from { stroke-dashoffset: 1; } }
@keyframes sprinkle { from { opacity: 0; transform: translateY(-22px); } }
@media (prefers-reduced-motion:reduce) { * { animation: none !important; } }
</style>
