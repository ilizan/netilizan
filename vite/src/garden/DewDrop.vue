<script setup>
defineProps({ color: String })
</script>

<template>
  <svg viewBox="0 0 100 116" fill="none" aria-hidden="true" :class="color">
    <defs>
      <radialGradient :id="'dew-'+color" cx=".35" cy=".72" r=".7">
        <stop stop-color="var(--lit)"/><stop offset=".48" stop-color="var(--paint)"/>
        <stop offset=".81" stop-color="var(--deep)"/><stop offset="1" stop-color="var(--paint)"/>
      </radialGradient>
    </defs>
    <ellipse cx="50" cy="106" rx="36" ry="6" fill="var(--deep)" opacity=".23"/>
    <path d="M50 5C65 31 91 49 91 69C91 121 9 121 9 69C9 49 35 31 50 5Z"
      :fill="'url(#dew-'+color+')'" stroke-linejoin="round" stroke-width="3" stroke="#fffdeb"/>
    <path d="M50 12Q52 23 69 43C76 53 69 56 59 49Q36 35 22 64C20 52 42 32 50 12" fill="white" opacity=".4"/>
    <path d="M22 64q2-10 11-17M20 74l1 3" stroke="white" stroke-linecap="round" stroke-width="5.8"/>
    <path d="M76 86Q88 70 81 62Q80 83 53 99Q68 97 76 86" fill="white" opacity=".6"/>
    <ellipse cx="33" cy="84" rx="6" ry="4" transform="rotate(36 33 84)" fill="white" opacity=".6"/>
  </svg>
</template>

<style scoped>
svg { display:block; width:100%; pointer-events:none; }
.red { --lit:#ff9994; --paint:#fc4055; --deep:#b60b38; }
.yellow { --lit:#fff9a0; --paint:#ffde19; --deep:#ee8f00; }
.blue { --lit:#6cf0ff; --paint:#0ea3ff; --deep:#2444c2; }
</style>
