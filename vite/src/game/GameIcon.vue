<script setup>
defineProps({ name: String })
</script>

<template>
  <svg viewBox="0 0 48 48" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <g v-if="name === 'home'" stroke-width="3.5">
      <path d="M9 23V39Q9 42 13 42H35Q39 42 39 39V22L24 10Z" fill="#ffd678"/>
      <path d="M3 22L21 6Q24 4 27 6L45 22L40 27L24 13L8 27Z" fill="#ff8192"/>
      <path d="M19 42V32A5 5 0 0 1 29 32V42" fill="#fff9dc"/>
    </g>
    <g v-else-if="name === 'sound' || name === 'muted'">
      <path d="M6 16H13L23 7Q26 5 26 11V38Q26 43 22 40L13 32H6Q4 32 4 30V18Q4 16 6 16Z" fill="currentColor" stroke-width="2"/>
      <path v-if="name === 'sound'" d="M32 17Q39 24 32 31M38 10Q52 24 38 38"/>
      <path v-else d="M32 18L44 30M44 18L32 30"/>
    </g>
    <path v-else-if="name === 'check'" d="M8 25L19 36L41 12" stroke-width="9"/>
    <path v-else-if="name === 'undo'" d="M21 8L5 21L21 34V26Q33 23 42 40Q45 15 21 15Z" fill="#ffb34f" stroke-width="3.3"/>
    <path v-else-if="name === 'replay'" d="M39 19a16 16 0 1 1-8-10M40 6v14H26" stroke-width="6"/>
    <path v-else-if="name === 'wish'" d="M12 43V26H27V43ZM20 21C10 21 15 11 20 5C22 11 30 20 20 21ZM30 31H36Q47 31 41 25M31 37H40M1 43H38"/>
    <path v-else d="M14 5V18M6 5V16Q6 24 14 24Q22 24 22 16V5M14 24V43M36 24V43M36 4C26 4 26 24 36 24C46 24 46 4 36 4Z"/>
  </svg>
</template>
