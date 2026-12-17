<script setup>
import TreatShop from '../TreatShop.vue'
import * as book from './recipe'
import Friend from './Friend.vue'
import Food from './Food.vue'
import Piece from './Piece.vue'
import view from './view.svg'

const clips = import.meta.glob('./voice/*.mp3', { eager: true, query: '?url', import: 'default' })
</script>

<template>
  <TreatShop shop="juice" :book :clips :view :food="Food" :friend="Friend" :piece="Piece" />
</template>
