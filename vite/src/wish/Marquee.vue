<script setup>
// Round strokes leave the title legible on small screens without a webfont.
const title = [
  'M18 6H72V36H18ZM19 21H71M46 38V82M21 46L9 62M19 53H79M23 68H71M6 83H84',
  'M5 57Q15 42 14 5H83M50 7L45 16M28 17H74V37H28ZM29 27H74M51 38V51Q51 59 43 55M34 45L24 54M66 45L78 53M19 66L10 80M33 64V75Q33 84 44 84H56Q66 84 66 75M48 64L55 70M75 64L84 77',
  'M7 29L9 45M36 25L29 39M21 8Q25 65 5 81M22 57L33 72M43 11H84V80H43ZM52 37H75M63 23Q64 52 51 65M64 43L76 64',
  'M7 18H83M28 6V28M63 6V28M32 36L6 59M21 47V84M50 35V73Q50 82 60 82H74Q85 82 83 69M81 38L35 69',
  'M19 12L70 5M45 12V46M8 26H82M36 27Q29 40 6 46M54 27Q67 40 84 45M18 55H65L60 65H78L73 79Q72 86 55 81M35 56Q35 74 11 83',
]
</script>

<template>
  <svg viewBox="0 0 650 136" fill="none" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="星愿烟花秀">
    <defs>
      <linearGradient id="wish-gilt" x2=".12" y2="1">
        <stop stop-color="#fffbdd"/><stop offset=".4" stop-color="#fff3a5"/><stop offset=".88" stop-color="#ffbc4f"/><stop offset="1" stop-color="#fff58b"/>
      </linearGradient>
      <g id="wish-logo">
        <path v-for="(d,i) in title" :key="i" :d
          :transform="`translate(${69+i*105} ${13+(2-i)**2*4}) rotate(${5*(i-2)} 45 45)`"/>
      </g>
      <g id="wish-spark">
        <path d="M40 45Q45 72 61 73Q43 79 40 105Q33 79 17 74Q34 72 40 45Z" fill="#ffdf78"/>
        <path d="M11 24Q13 36 21 38Q13 40 11 51Q8 40 1 38Q8 36 11 24Z" fill="#fff3b4"/>
        <path d="M45 30L58 43M21 105L8 117" stroke="#ffc960" stroke-width="5"/>
      </g>
    </defs>
    <use href="#wish-spark"/>
    <use href="#wish-spark" transform="translate(650 0) scale(-1 1)"/>
    <use href="#wish-logo" stroke="#331f63" stroke-width="25" transform="translate(0 6)"/>
    <use href="#wish-logo" stroke="#ffc870" stroke-width="20" opacity=".65" transform="translate(0 4)"/>
    <use href="#wish-logo" stroke="#763259" stroke-width="19"/>
    <use href="#wish-logo" stroke="#c06739" stroke-width="12" transform="translate(0 2.5)"/>
    <path v-for="(d,i) in title" :key="i" :d :stroke-width="i===1?7.9:10.5" stroke="url(#wish-gilt)"
      :transform="`translate(${69+i*105} ${13+(2-i)**2*4}) rotate(${5*(i-2)} 45 45)`"/>
  </svg>
</template>
