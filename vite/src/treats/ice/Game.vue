<script setup>
import TreatShop from '../TreatShop.vue'
import * as book from './recipe'
import Friend from './Friend.vue'
import Food from './Food.vue'
import Piece from './Piece.vue'
import view from './view.svg'

const clips = {
  ...import.meta.glob('./voice/{pinkScoop,mintScoop,mangoScoop,cocoaScoop,grapeScoop}.mp3', { eager: true, query: '?inline', import: 'default' }),
  ...import.meta.glob(['./voice/*.mp3', '!./voice/{pinkScoop,mintScoop,mangoScoop,cocoaScoop,grapeScoop}.mp3'], { eager: true, query: '?url', import: 'default' }),
}
</script>

<template>
  <TreatShop shop="ice" :book :clips :view :food="Food" :friend="Friend" :piece="Piece" />
</template>
