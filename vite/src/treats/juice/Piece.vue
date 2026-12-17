<script setup>
import { useId } from 'vue'

defineProps({ name: { type: String, required: true } })
const gloss = useId()
</script>

<template>
  <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">
    <g v-if="name === 'milk' || name === 'soda'" :stroke="name === 'milk' ? '#537ba6' : '#267cb0'">
      <path d="M32 20H68V32C68 43 81 38 81 59V79Q81 93 68 93H32Q19 93 19 79V59C19 39 32 43 32 32Z" fill="#efffff"/>
      <path d="M21 51C34 57 66 40 79 49V78Q79 91 68 91H32Q21 91 21 78Z" stroke="none" :fill="name === 'milk' ? '#ffdfb4' : '#3cb9ed'"/>
      <path d="M21 51Q31 55 69 47V76Q69 84 61 84H25Q21 84 21 76" stroke="none" :fill="name === 'milk' ? '#fff9e1' : '#86f2fc'"/>
      <rect x="27" y="8" width="46" height="16" rx="6" :fill="name === 'milk' ? '#7ccaff' : '#99f3b1'"/>
      <path d="M35 14H51M30 53v18" stroke="white" stroke-width="6"/>
      <path v-if="name === 'milk'" d="M51 76C22 62 44 46 51 58C62 46 78 64 51 76Z" fill="url(#freshRed)" stroke="#d85a5a" stroke-width="2.5"/>
      <g v-else stroke="white" stroke-width="3">
        <circle cx="57" cy="58" r="7"/><circle cx="43" cy="77" r="4"/><circle cx="64" cy="77" r="2"/>
        <circle cx="45" cy="40" r="3" fill="#80cff6" stroke="#7acbf3"/>
      </g>
    </g>
    <g v-else-if="name === 'coconut'" transform="rotate(9 50 50)">
      <path d="M8 51Q9 23 46 22Q93 19 92 52C92 110 5 108 8 51Z" fill="#a96545" stroke="#80452e"/>
      <path d="M15 44Q6 71 43 85Q23 68 24 44M43 45Q43 73 61 85Q49 66 56 43" fill="#e09757"/>
      <path d="M18 36Q34 10 78 28Q100 40 74 50C45 61 4 53 18 36Z" fill="#fffdf3" stroke="#7d4a31"/>
      <ellipse cx="50" cy="40" rx="24" ry="9" fill="#ffe2b8"/>
      <path d="M52 42L62 11H84" stroke="#be445d" stroke-width="10"/>
      <path d="M52 42L62 11H84" stroke="#ff86a2" stroke-width="5"/>
      <path d="M36 36Q2 40 5 10Q37 8 36 36Z" fill="url(#leaf)" stroke="#508943"/>
    </g>
    <g v-else-if="name === 'peach' || name === 'lemon'">
      <path d="M14 23H73L66 83Q66 91 58 91H31Q22 91 22 83Z" fill="#e7ffff" stroke="#558eae"/>
      <path d="M20 41Q39 48 68 39L62 82Q62 87 55 87H32Q26 87 26 81Z" :fill="name === 'peach' ? '#ff9581' : '#ffd534'"/>
      <path d="M24 32L29 71" stroke="white" stroke-width="6"/>
      <g v-if="name === 'peach'">
        <path d="M65 23Q47 22 41 6Q69 0 68 23" fill="url(#leaf)" stroke="#558d47"/>
        <path d="M67 22C45 9 26 49 64 63Q69 68 73 63C107 39 87 14 67 22Z" fill="#ff9c95" stroke="#d9626c"/>
        <path d="M66 25Q81 36 71 54" stroke="#f46a75"/>
        <path d="M51 39Q51 33 56 30" stroke="#ffe6ce" stroke-width="6"/>
      </g>
      <g v-else transform="translate(70 33) rotate(18)">
        <circle r="25" fill="url(#sunshine)" stroke="#dd9715"/>
        <circle r="20" fill="#ffeb6e" stroke="#fffbe0"/>
        <path d="M-19 0H19M0 19V-19M-13 13L13-13M13 13L-13-13" stroke="#fffbe0" stroke-width="3"/>
      </g>
    </g>
    <g v-else-if="name === 'iceCube'" transform="rotate(12 50 50)" stroke="#449dcd">
      <path d="M11 33Q11 25 20 21L43 10Q49 7 56 10L81 21Q89 25 89 34V67Q89 74 82 78L55 91Q49 94 43 91L19 79Q11 75 11 68Z" fill="#c6f7ff"/>
      <path d="M49 90V45L87 28V68Q87 74 78 78Z" fill="#63c6f9" stroke="none"/>
      <path d="M14 29L49 45L86 28M49 45V89"/>
      <path d="M23 43V65L32 69M33 26L48 19" stroke="white" stroke-width="7"/>
      <path d="M64 57L69 46L73 54L82 55L74 62L71 73L66 65L58 64Z" fill="white" stroke="none"/>
    </g>
    <g v-else-if="name === 'pearl'">
      <defs>
        <radialGradient :id="gloss" cx=".4" cy=".33" r=".66">
          <stop stop-color="#c58163"/><stop offset=".6" stop-color="#894b43"/><stop offset="1" stop-color="#42213d"/>
        </radialGradient>
      </defs>
      <g v-for="(point,i) in [[51,32],[28,64],[71,66]]" :key="i" :transform="'translate('+point+')'">
        <circle r="22" :fill="'url(#'+gloss+')'" stroke="#552d39"/>
        <path d="M-11-5Q-10-10-4-12" stroke="#fff3e0" stroke-width="6"/>
        <circle cx="10" cy="6" r="2" fill="#ffc7a0"/>
      </g>
    </g>
    <g v-else-if="name === 'jelly'">
      <path d="M25 27C31 12 69 12 75 27L91 72C92 87 8 87 9 72Z" fill="#ce7adf" stroke="#8746ae"/>
      <path d="M23 66L33 32H75L81 58Q78 75 23 66" fill="#e7abfa"/>
      <ellipse cx="50" cy="29" rx="25" ry="12" fill="#ffd8ff" stroke="#b15ed1"/>
      <path d="M26 58L31 43M39 28L47 26M49 59L50 50" stroke="#fff" stroke-width="7"/>
      <path d="M50 68v4M74 44l5 21" stroke="#b15ed1" stroke-width="5"/>
    </g>
    <g v-else-if="name === 'honey'">
      <path d="M19 36Q5 50 12 79Q15 92 43 92Q75 92 76 77Q83 52 68 36Z" fill="#ffad1e" stroke="#a95b25"/>
      <path d="M52 39L84 9" stroke="#a96333" stroke-width="12"/>
      <path d="M52 39L84 9" stroke="#ffca7b" stroke-width="6"/>
      <rect x="15" y="26" width="57" height="13" rx="6" fill="#ffeb93" stroke="#a95b25"/>
      <path d="M28 37Q34 21 57 31Q79 36 66 57Q59 65 54 52Q50 40 41 55Q29 61 28 37Z" fill="url(#sunshine)" stroke="#d17f29"/>
      <path d="M21 49Q16 58 20 70M36 37L43 35" stroke="#fffbd7" stroke-width="6"/>
      <path d="M44 58L55 65V77L44 84L33 77V65Z" fill="#fff2a1" stroke="#c87826" stroke-width="2.5"/>
    </g>
    <g v-else-if="name === 'mintLeaf'" stroke="#218363">
      <path d="M47 77Q6 76 8 22Q62 25 47 77Z" fill="#61d693"/>
      <path d="M45 83Q41 24 90 9Q105 70 45 83Z" fill="url(#leaf)"/>
      <path d="M47 90L45 75L21 40M47 80L79 30M59 60L77 51M63 54L62 40M31 54L30 46"/>
      <path d="M51 48Q55 36 64 30M16 32L19 34" stroke="#e3ffab" stroke-width="5"/>
    </g>
    <use v-else :href="'#piece-'+name"/>
  </svg>
</template>
