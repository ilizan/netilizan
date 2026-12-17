<script setup>
defineProps({ name: String })
</script>

<template>
  <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g v-if="name==='photos'" stroke="#ffeec6" stroke-width="2.6">
      <path d="M3 12L28 3L38 32L13 41Z" fill="#f79ba9"/>
      <g transform="rotate(9 25 23)">
        <rect x="11" y="7" width="29" height="33" rx="4" fill="#fff8dc"/>
        <rect x="13" y="9" width="25" height="23" rx="2" stroke="none" fill="#8fd9ff"/>
        <circle fill="#ffd059" cx="21" cy="16" r="4" stroke="none"/>
        <path d="M13 31L20 22L26 26L32 18L38 24V32H13Z" fill="#44b695" stroke="none"/>
        <path d="M23 36H28" stroke="#feb576" />
      </g>
    </g>
    <g v-else-if="name==='music'">
      <path d="M15 31V12L36 6V26M15 19L36 13" stroke="#ffedb8" stroke-width="5"/>
      <ellipse cx="10" cy="33" rx="7.5" ry="6.5" fill="#ff99bc" stroke="#ffe1bc" transform="rotate(-24 10 33)"/>
      <ellipse cx="31" cy="28" rx="7.5" ry="6.5" fill="#bd95ff" stroke="#ffe5c2" transform="rotate(-24 31 28)"/>
      <path d="M4 12L7 7L9 12L7 15Z" stroke="#fff082" fill="#fff082"/>
    </g>
    <path v-else-if="name==='star'" d="M21 4Q22 2 24 5L29 15L40 17Q43 17 40 20L32 28L34 39Q34 42 31 40L22 35L12 40Q9 41 10 38L12 28L4 20Q1 17 5 17L16 15Z" fill="currentColor" stroke-width="2.3"/>
    <path v-else-if="name==='close'" d="M11 11L33 33M33 11L11 33"/>
    <path v-else-if="name==='plus'" d="M22 8V36M8 22H36"/>
    <path v-else-if="name==='save'" d="M22 4V28M12 19L22 29L32 19M6 28V37H38V28"/>
    <path v-else-if="name==='again'" d="M8 16A16 16 0 1 1 7 28M8 6V17H19"/>
    <path v-else-if="name==='play'" d="M13 6L36 22L13 38Z" fill="currentColor"/>
    <path v-else-if="name==='check'" d="M7 23L17 33L37 11" stroke-width="6"/>
    <path v-else-if="name==='skip'" d="M9 11L22 22L9 33M23 11L36 22L23 33"/>
    <path v-else-if="name==='back'" d="M21 8L6 22L21 36M6 22H39" stroke-width="4"/>
  </svg>
</template>
