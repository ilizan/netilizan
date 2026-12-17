import { createApp } from 'vue'
import { createRouter, createWebHashHistory, createWebHistory, RouterView } from 'vue-router'
import { track } from './analytics'
import Home from './home/Home.vue'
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
    { path: '/', name: 'home', component: Home },
    {
      path: '/wish',
      name: 'wish',
      component: () => import('./wish/WishGame.vue'),
      meta: { title: '星愿烟花秀 · ilizan' },
    },
    {
      path: '/garden',
      name: 'garden',
      component: () => import('./garden/GardenGame.vue'),
      meta: { title: '彩蝶花园 · ilizan' },
    },
    {
      path: '/train',
      name: 'train',
      component: () => import('./train/TrainGame.vue'),
      meta: { title: '拼拼小火车 · ilizan' },
    },
    {
      path: '/pond',
      name: 'pond',
      component: () => import('./pond/MoonPond.vue'),
      meta: { title: '月光荷塘 · ilizan' },
    },
    {
      path: '/cake',
      name: 'cake',
      component: () => import('./game/CakeGame.vue'),
      meta: { title: '小兔蛋糕屋 · ilizan' },
    },
    {
      path: '/ice',
      name: 'ice',
      component: () => import('./treats/ice/Game.vue'),
      meta: { title: '企鹅冰淇淋 · ilizan' },
    },
    {
      path: '/pizza',
      name: 'pizza',
      component: () => import('./treats/pizza/Game.vue'),
      meta: { title: '熊猫披萨店 · ilizan' },
    },
    {
      path: '/juice',
      name: 'juice',
      component: () => import('./treats/juice/Game.vue'),
      meta: { title: '小猫果汁吧 · ilizan' },
    },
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

router.afterEach((to, from, failure) => {
  if (!failure) document.title = to.meta.title ?? 'ilizan'
})
router.isReady().then(() => track(router.currentRoute.value.name))

createApp(RouterView).use(router).mount('#app')
