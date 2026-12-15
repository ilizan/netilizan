import { createApp } from 'vue'
import { createRouter, createWebHashHistory, createWebHistory, RouterView } from 'vue-router'
import { track } from './analytics'
import './style.css'

// Normalize direct visits to either static index file before matching routes.
if (location.pathname.endsWith('/index.html')) {
  history.replaceState(null, '', location.pathname.slice(0, -10) + location.search + location.hash)
}

// Keep direct links to /cmd?topic=... on their original URLs.
const base = import.meta.env.BASE_URL
const directNotes = location.pathname.replace(/\/$/, '') === base + 'cmd'
const router = createRouter({
  history: directNotes ? createWebHistory(base) : createWebHashHistory(base),
  routes: [
    { path: '/', name: 'home', component: () => import('./home/Home.vue') },
    {
      path: '/shengdan',
      name: 'shengdan',
      component: () => import('./shengdan/ChristmasAdventure.vue'),
      meta: { title: '圣诞奇遇记 · 北极小镇' },
    },
    { path: '/cmd', name: 'notes', component: () => import('./notes/Notes.vue'), meta: { title: '开发笔记 · ilizan' } },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach(to => {
  document.title = to.meta.title ?? 'ilizan'
})
router.isReady().then(() => track(router.currentRoute.value.name))

createApp(RouterView).use(router).mount('#app')
