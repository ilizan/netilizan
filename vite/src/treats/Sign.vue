<script setup>
import { menus } from './menu'

const props = defineProps({ shop: String })

// Rounded strokes, drawn on a 90-unit square for each character.
const strokes = {
  企: 'M5 37Q29 26 44 6Q58 23 85 35 M20 51V78 M45 35V78M46 56H72M5 80H85',
  鹅: 'M23 7L4 13M1 32H46M14 12V76Q14 85 4 80M1 59L24 48M29 5Q29 64 41 78Q46 84 48 72M45 45Q40 62 24 76M42 12L45 18 M68 4L63 15M55 16H84L82 37H76M65 28L68 32M54 17V50H87L85 77Q84 85 73 81M52 64H70',
  冰: 'M7 14L20 25M6 75L21 49M26 35H42Q38 57 22 69M53 7V76Q53 88 38 81 M55 33Q63 56 85 71M80 22L62 39',
  淇: 'M8 8L19 16M5 34L16 41M7 79L19 58M28 19H81M39 7V60M69 7V60M40 34H66M40 47H66M26 62H84M44 72L29 83M65 72L80 83',
  淋: 'M9 8L19 17M5 34L14 42M6 80L17 58M23 28H50M36 8V82M35 31L21 61M38 37L48 49M56 27H83M67 7V82M65 32Q62 53 49 68M69 32L85 65',
  熊: 'M20 6L7 22L41 20M33 10L43 24M10 63V33H38V59Q38 66 30 61M12 44H37M12 54H37 M54 6V23Q54 32 73 29Q83 29 83 21M79 8L55 17M54 39V55Q54 64 74 61Q84 61 84 54M78 40L55 48M15 72L7 83M34 74L36 82M54 73L57 82M73 71L82 81',
  猫: 'M6 10Q28 31 25 70Q24 85 9 80M27 8L5 36M22 41L6 60M34 20H85M46 6V31M72 6V31M37 42H81V80H37ZM59 43V79M38 61H80',
  披: 'M5 25H30M18 6V75Q18 86 7 80M4 58L30 44M29 78Q41 69 40 23H84L80 32M60 6V42M42 44H77Q69 70 44 83M49 46Q58 71 84 82',
  萨: 'M6 16H84M28 6V26M62 6V26M10 82V34H30L24 49Q39 66 22 67M39 37H82M57 30L62 36M49 44L55 54M73 44L67 55M82 57H45Q45 73 36 82',
  店: 'M42 6L48 13M82 19H16Q18 64 5 80M50 23V53M51 37H79M30 54H76V80H30Z',
  小: 'M44 8V72Q45 87 26 79M15 36Q11 53 5 60M71 35Q77 44 83 58',
  果: 'M16 8H74V39H16ZM17 23H73M45 9V83M6 54H84M40 55Q29 70 7 79M51 55Q65 71 83 79',
  汁: 'M10 8L24 19M5 33L19 44M8 79L23 55M32 36H84M57 7V83',
  吧: 'M6 15H24V64H6ZM37 44H79V11H37V68Q37 80 50 80H71Q84 80 84 64M58 13V42',
}
const letters = [...menus[props.shop].title].map((char, i) => ({
  char,
  transform: `translate(${46 + i * 102} ${17 + (i - 2)**2 * 5}) rotate(${(i - 2) * 4} 45 45)`,
  color: i < 2 ? 'url(#shine-1)' : 'url(#shine-2)',
  width: { 鹅: 8, 熊: 8.5, 淇: 10, 猫: 11, 果: 11, 萨: 10 }[char] ?? 12.5,
}))
</script>

<template>
  <h1 :aria-label="menus[shop].title">
    <svg viewBox="0 0 590 147" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">
      <defs>
        <linearGradient v-for="t in [1, 2]" :key="t" :id="'shine-' + t" x2="0" y2="1">
          <stop :stop-color="'var(--ink' + t + ')'"/><stop offset=".99" :stop-color="'var(--deep' + t + ')'"/>
        </linearGradient>
        <g id="treat-name">
          <path v-for="{ char, transform } in letters" :key="char" :d="strokes[char]" :transform/>
        </g>
      </defs>
      <use href="#treat-name" stroke="var(--outline)" transform="translate(0 6)" stroke-width="32"/>
      <use href="#treat-name" stroke="#ffe6ac" transform="translate(0 3)" stroke-width="30"/>
      <use href="#treat-name" stroke="#fffef3" stroke-width="29"/>
      <g v-for="{ char, transform, color, width } in letters" :key="char" :transform :stroke-width="width">
        <path :d="strokes[char]" stroke="var(--outline)" transform="translate(0 1.6)"/>
        <path :d="strokes[char]" :stroke="color"/>
      </g>
      <g stroke="#fffdeb" stroke-width="5" fill="#ffcf32">
        <path d="M25 25Q28 45 44 48Q28 51 25 71Q22 51 6 48Q22 45 25 25 M563 72Q566 92 582 95Q566 98 563 117Q560 98 544 95Q560 92 563 72"/>
        <path fill="#ff7895" d="M549 48C506 30 532 4 545 20C560 -2 585 18 549 48"/>
      </g>
    </svg>
  </h1>
</template>

<style scoped>
h1 { width: min(42vw, 56dvh); margin: 0; filter: drop-shadow(0 4px 1px #7543412b); }
svg { width: 100%; display: block; }
@media (max-aspect-ratio: 4/5) {
  h1 { width: min(58vw, 43dvh); }
}
</style>
