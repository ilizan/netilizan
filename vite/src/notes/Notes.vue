<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { pages } from './pages'
import Icon from '../Icon.vue'
import './notes.css'

const route = useRoute()
const home = import.meta.env.BASE_URL
const page = computed(() => pages.find(item => item.id === route.query.topic) ?? pages[0])
const expanded = ref(false)
watch(() => route.query.topic, () => { expanded.value = false })
</script>

<template>
  <div class="notes">
    <header>
      <div class="bar">
        <a :href="home" class="brand" aria-label="ilizan 首页">ilizan</a>
        <RouterLink to="/cmd" @click="expanded = false">开发笔记</RouterLink>
        <button :aria-expanded="expanded" aria-controls="directory" @click="expanded = !expanded">
          <Icon name="menu" /> 目录
        </button>
      </div>
    </header>
    <main>
      <nav id="directory" aria-label="开发笔记" :class="{ expanded }">
        <h2>笔记目录</h2>
        <RouterLink v-for="item in pages" :key="item.id" :to="{ name: 'notes', query: { topic: item.id } }"
          :aria-current-value="item === page ? 'page' : 'false'" @click="expanded = false">
          {{ item.label ?? item.title }}
        </RouterLink>
        <a class="admin" href="https://ilizan.github.io/boot-admin/index.html" target="_blank" rel="noopener">
          后台管理系统 <Icon name="arrow" />
        </a>
      </nav>
      <article>
        <h1>{{ page.title }}</h1>
        <p v-if="page.date" class="date">历史笔记 · <time>{{ page.date }}</time></p>
        <component :is="page.component" />
      </article>
    </main>
  </div>
</template>
