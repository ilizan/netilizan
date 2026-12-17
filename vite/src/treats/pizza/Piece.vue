<script setup>
import { computed, useId } from 'vue'
import { sauces } from './recipe'
import slice from './icon.svg'

const props = defineProps({ name: { type: String, required: true } })
const paintId = 'pz-' + useId()
const colors = computed(() => sauces[props.name] ?? ({
  tomato: ['#ffb389', '#ff5148', '#d52127'],
  mushroom: ['#ffe6ac', '#d8804f', '#a4442d'],
  pepper: ['#e0ff89', '#8be13d', '#2db35a'],
  corn: ['#ffffae', '#ffdb35', '#ff9620'],
  onion: ['#ffe2fa', '#f5adf3', '#c76cd3'],
  sausage: ['#ffab74', '#fe684b', '#cc3431'],
  shrimp: ['#fff5dc', '#ffb085', '#fc644b'],
  pineapple: ['#ffffba', '#ffee53', '#ffbd23'],
  bacon: ['#ffb398', '#fa6e60', '#d93b2d'],
  cheese: ['#fffbb4', '#ffdc51', '#ffa728'],
})[props.name])
</script>

<template>
  <svg viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"
    :fill="'url(#' + paintId + ')'">
    <defs v-if="colors">
      <radialGradient :id="paintId" cx=".35" cy=".15" r=".85">
        <stop :stop-color="colors[0]"/><stop offset=".53" :stop-color="colors[1]"/>
        <stop offset="1" :stop-color="colors[2]"/>
      </radialGradient>
    </defs>
    <g v-if="name === 'tomato'">
      <circle cx="50" cy="51" r="42" stroke="#bb2828" stroke-width="4"/>
      <circle cx="50" cy="51" r="34" fill="#fff5a2" stroke="#ff8460" stroke-width="3"/>
      <g v-for="i in 3" :key="i" :transform="'rotate(' + i*120 + ' 50 51)'">
        <path d="M29 30Q50 10 72 31Q75 36 69 39L57 45Q50 40 42 45L29 38Q25 34 29 30" fill="#e53126"/>
        <path d="M36 34l3 2m5-6 2 4m9-4-1 4m10 0-3 2" stroke="#ffe883" stroke-width="4"/>
      </g>
      <path d="M16 44Q19 28 34 21" fill="none" stroke="#ffe8c7" stroke-width="5"/>
    </g>
    <g v-else-if="name === 'mushroom'" transform="rotate(-13 50 50)">
      <path d="M9 50Q8 11 49 9Q88 8 92 50C96 74 4 76 9 50Z" stroke="#873f2d" stroke-width="4"/>
      <ellipse cx="50" cy="54" rx="40" ry="14" fill="#ffdfa0" stroke="#903f2b" stroke-width="3"/>
      <path d="M18 56l22-4m-11 10 14-8m40 1-17-3m6 10-12-8" stroke="#cd8051" stroke-width="3"/>
      <path d="M37 51Q50 45 63 51Q59 60 68 79C69 96 33 96 32 81Q39 59 37 51Z" fill="#fff2d5" stroke="#97462e" stroke-width="4"/>
      <path d="M56 58Q56 73 62 80Q59 87 46 85L54 79Z" fill="#ffcd8d"/>
      <path d="M20 39Q23 27 35 23M44 19h3" stroke="#fff4d1" fill="none" stroke-width="6"/>
    </g>
    <g v-else-if="name === 'pepper'">
      <path fill-rule="evenodd" d="M48 14C70-5 98 19 85 43C107 67 82 101 54 86C28 106 1 81 14 54C-5 28 17 3 48 14ZM49 32C37 21 16 34 29 47Q40 52 33 58C22 73 36 83 46 71Q52 61 58 69C73 79 83 63 69 54Q59 49 68 42C79 27 62 21 54 32Z"
        stroke="#228343" stroke-width="4"/>
      <path d="M15 40Q12 19 34 18M58 16Q70 10 78 21M23 77l3 3"
        stroke="#f1ffaf" stroke-width="5" fill="none"/>
    </g>
    <g v-else-if="name === 'corn'" transform="rotate(31 50 50)">
      <rect x="26" y="6" width="48" height="84" rx="23" stroke="#cb7218" stroke-width="4"/>
      <path d="M42 10Q34 31 40 77M57 10Q65 31 59 77M29 24Q51 16 71 24M27 39Q48 32 73 39M28 54Q53 46 73 54M29 69Q50 61 71 69"
        stroke="#dd8617" fill="none" stroke-width="2.8"/>
      <path d="M35 17l2-3M45 27h6M45 41h6M45 56h6" stroke="#ffffd1" stroke-width="5"/>
      <path d="M50 89Q12 79 15 41Q27 55 38 57Q53 63 50 89ZM48 91Q43 62 66 57Q78 54 85 39Q89 82 48 91Z"
        stroke="#438f32" fill="#9bd644" stroke-width="3.5"/>
      <path d="M55 84L71 64M43 77l-8-11" stroke="#5aae38" stroke-width="4"/>
    </g>
    <g v-else-if="name === 'onion'">
      <circle cx="50" cy="50" r="42" stroke="#932f97" stroke-width="4"/>
      <circle v-for="r in [33, 23, 13]" :key="r" cx="50" cy="50" :r="r" stroke="#a84db1" stroke-width="3.5"/>
      <path d="M17 37Q21 24 35 18M44 15h4M26 38Q32 29 40 27M42 49q2-9 11-7" stroke="#fff6ff" stroke-width="5" fill="none"/>
      <ellipse cx="52" cy="51" rx="4" ry="6" fill="#ffefed"/>
    </g>
    <g v-else-if="name === 'sausage'">
      <circle cx="50" cy="51" r="42" stroke="#96262b" stroke-width="4"/>
      <circle cx="50" cy="48" r="37" stroke="#ffb086" stroke-width="3"/>
      <path d="M28 49l1-2m21 20 1 1m5-37 2-2m11 20 2 2M35 65l-2-3M43 34l-2 1" stroke="#ffdf9f" stroke-width="7"/>
      <path d="M52 48l-2 2m14 16 1-2M37 53l2 2m-4-20 3 2" stroke="#c43131" stroke-width="6"/>
      <path d="M23 39Q27 24 48 21" fill="none" stroke="#ffdbb0" stroke-width="6"/>
    </g>
    <g v-else-if="name === 'shrimp'">
      <path d="M72 53Q68 36 50 42C37 46 43 66 56 67Q66 70 73 61L81 71C56 111 0 80 10 42C23-6 95 0 88 48Q86 60 72 53Z"
        stroke="#c9482f" stroke-width="4"/>
      <path d="M71 69Q62 58 69 50Q72 47 79 57Q96 50 93 58Q92 72 76 74Z" fill="#fa6540" stroke="#ce482e" stroke-width="3.5"/>
      <path d="M42 55Q26 40 12 48M50 42Q33 36 33 17M63 42Q57 28 65 15M51 66Q34 65 28 79"
        fill="none" stroke="#ef6d4b" stroke-width="5"/>
      <path d="M23 34l4-5m16-6q5-3 12-2m15 5 5 6M18 54l2 8" fill="none" stroke="#fff9e6" stroke-width="6"/>
    </g>
    <g v-else-if="name === 'pineapple'" transform="rotate(16 50 50)">
      <path d="M50 10A40 40 0 1 1 49.9 10M50 34A16 16 0 1 0 50.1 34Z"
        fill-rule="evenodd" stroke="#e88219" stroke-width="5"/>
      <path v-for="i in 12" :key="i" :transform="'rotate(' + i*30 + ' 50 50)'"
        d="M46 13L50 19L54 13M50 23V28" stroke="#efa318" stroke-width="3.5" fill="none"/>
      <path d="M23 45Q25 29 40 24" fill="none" stroke="#ffffcb" stroke-width="6"/>
    </g>
    <g v-else-if="name === 'bacon'" transform="rotate(-35 50 50)">
      <path d="M7 29Q21 20 40 29T74 29Q84 24 93 28V69Q86 65 74 71Q55 81 40 72T7 71Z" stroke="#9c3626" stroke-width="4"/>
      <path d="M10 39Q23 33 39 41T73 42Q83 36 90 39M10 60Q20 52 40 60T73 61Q83 55 90 58"
        stroke="#ffe4b9" fill="none" stroke-width="7"/>
      <path d="M14 47l11-1m26 8 9 1" stroke="#ffd4b3" stroke-width="4"/>
    </g>
    <g v-else-if="name === 'cheese'">
      <path d="M7 46L61 14Q83 18 92 39V70L7 85Z" stroke="#c36b1a" stroke-width="4"/>
      <path d="M7 46L61 14Q83 18 92 39Z" fill="#fff6a7" stroke="#d77b1b" stroke-width="3"/>
      <g fill="#ec811b" stroke="#ffea65" stroke-width="2">
        <circle cx="26" cy="65" r="7"/><circle cx="49" cy="53" r="6"/>
        <circle cx="72" cy="58" r="10"/><ellipse cx="61" cy="31" rx="9" ry="5"/>
      </g>
      <path d="M13 52l18-1M53 24l7-4" stroke="#fff9cb" stroke-width="5"/>
    </g>
    <g v-else-if="sauces[name]">
      <path d="M7 40Q9 79 35 86Q48 91 65 86Q92 79 93 40Z" fill="#fff7e6" stroke="#b16d41" stroke-width="4"/>
      <path d="M14 58Q46 84 85 58Q79 71 70 75Q44 86 21 69Z" fill="#f7bc78"/>
      <ellipse cx="50" cy="40" rx="44" ry="27" fill="#fffbf2" stroke="#af6743" stroke-width="3"/>
      <ellipse cx="50" cy="41" rx="38" ry="21" :stroke="colors[2]" stroke-width="3"/>
      <path d="M19 41Q24 28 43 27M33 48Q54 56 67 46Q78 35 55 34Q39 34 41 40Q42 44 52 43" stroke="#fff9df" stroke-width="5" opacity=".8" fill="none"/>
      <path d="M59 34Q49 15 72 11Q77 24 59 34M59 34Q72 16 85 25Q81 38 59 34" fill="#91dd55" stroke="#439340" stroke-width="3"/>
    </g>
    <image v-else-if="name === 'slice'" :href="slice" width="100" height="100"/>
  </svg>
</template>
