import { createApp } from 'vue'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import { track } from './analytics'
import './style.css'

// Normalize direct visits to either static index file before matching routes.
if (location.pathname.endsWith('/index.html')) {
  history.replaceState(null, '', location.pathname.slice(0, -10) + location.search + location.hash)
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('./home/Home.vue') },
    { path: '/cmd', name: 'notes', component: () => import('./notes/Notes.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach(to => {
  document.title = to.name === 'notes' ? '开发笔记 · ilizan' : 'ilizan'
})
router.isReady().then(() => track(router.currentRoute.value.name))

createApp(RouterView).use(router).mount('#app')
