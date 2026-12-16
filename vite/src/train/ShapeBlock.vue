<script setup>
import { computed, useId } from 'vue'
import { shapes } from './puzzle'

const props = defineProps({ type: String, hole: Boolean })
const shape = computed(() => shapes[props.type])
const id = useId()
</script>

<template>
  <svg viewBox="0 0 128 128" aria-hidden="true" stroke-linejoin="round">
    <defs>
      <linearGradient :id="id" x1=".25" x2=".45" y2="1">
        <stop :stop-color="shape.colors[0]" />
        <stop offset=".45" :stop-color="shape.colors[1]" />
        <stop offset="1" :stop-color="shape.colors[2]" />
      </linearGradient>
      <linearGradient :id="id+'h'" x2="0" y2="1">
        <stop stop-color="#6c3420" />
        <stop offset=".5" stop-color="#ac5830" />
        <stop offset="1" stop-color="#c67a40" />
      </linearGradient>
      <clipPath :id="id+'cut'"><path :d="shape.path" /></clipPath>
    </defs>
    <g v-if="hole">
      <path :d="shape.path" transform="translate(0 8)" fill="#ffe5a2" stroke="#ffe6ab" stroke-width="6" />
      <path :d="shape.path" transform="translate(0 5)" :fill="'url(#'+id+'h)'" stroke="#914a26" stroke-width="6" />
      <path :d="shape.path" transform="translate(3 9) scale(.95)" fill="none" :stroke="shape.colors[0]" stroke-dasharray="4 7" stroke-linecap="round" stroke-width="3.7" />
    </g>
    <g v-else>
      <path :d="shape.path" transform="translate(0 10)" :fill="shape.colors[3]" :stroke="shape.colors[3]" stroke-width="4"/>
      <path :d="shape.path" transform="translate(0 6)" :fill="shape.colors[2]" :stroke="shape.colors[3]" stroke-width="4"/>
      <path :d="shape.path" :fill="'url(#'+id+')'" :stroke="shape.colors[3]" stroke-width="3"/>
      <g :clip-path="'url(#'+id+'cut)'">
        <path d="M-7 55 C30 49 51 55 76 41 S110 32 140 32 M-6 65 C20 49 63 69 91 42 T145 27 M0 72 C29 74 60 79 94 59 S114 55 140 46 M0 94 Q107 75 102 93" fill="none" stroke="white" opacity=".16" stroke-width="2.3" />
        <path d="M0 0 H128 V35 Q59 89 0 71Z" fill="white" opacity=".09" />
        <path :d="shape.path" transform="translate(0 4)" fill="none" :stroke="shape.colors[0]" stroke-width="5" />
      </g>
      <path :d="shape.path" transform="translate(4.5 4) scale(.93)" stroke="#fffbd599" fill="none" stroke-width="2.4"/>
      <ellipse :transform="'translate(' + (['triangle','star'].includes(type) ? '59 29' : '42 37') + ') rotate(-32)'"
        rx="8" ry="4" fill="#fffceb" opacity=".7" />
    </g>
  </svg>
</template>
