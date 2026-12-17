import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h } from 'vue'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import Home from '../home/Home.vue'

vi.mock('../home/NightSky.vue', () => ({ default: () => null }))

let app
afterEach(() => {
  app.unmount()
  vi.unstubAllGlobals()
})

async function mountHome() {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  let resolve, reject
  const game = new Promise((ok, fail) => { resolve = ok; reject = fail })
  const load = vi.fn(() => game)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Home },
      { path: '/cake', name: 'cake', component: load },
      ...['garden', 'pond', 'train', 'shengdan', 'ice', 'pizza', 'juice', 'wish'].map(name => ({
        path: '/' + name, name, component: { render: () => h('div', name) },
      })),
    ],
  })
  const host = document.createElement('div')
  app = createApp(RouterView).use(router)
  await router.isReady()
  app.mount(host)
  return { host, link: host.querySelector('.cake'), resolve, reject, load }
}

it('按下入口提前加载，点击时显示提示，重复点击只请求一次', async () => {
  const { host, link, resolve, load } = await mountHome()
  const press = Object.assign(new MouseEvent('pointerdown'), { isPrimary: true })
  link.dispatchEvent(press)
  expect(load).toHaveBeenCalledOnce()
  expect(host.querySelector('[role=status]').textContent).toBe('')
  link.click()
  await vi.waitFor(() => expect(link.getAttribute('aria-busy')).toBe('true'))
  expect(host.querySelector('[role=status]').textContent).toContain('正在打开小兔蛋糕屋')
  link.click()
  resolve({ render: () => h('div', '蛋糕已打开') })
  await vi.waitFor(() => expect(host.textContent).toBe('蛋糕已打开'))
  expect(load).toHaveBeenCalledOnce()
})

it('加载失败时清除等待提示，仍可进入其他游戏', async () => {
  const { host, link, reject, load } = await mountHome()
  link.click()
  await vi.waitFor(() => expect(load).toHaveBeenCalledOnce())
  reject(new Error('offline'))
  await vi.waitFor(() => expect(host.querySelector('[role=status]').textContent).toContain('刷新重试'))
  expect(link.getAttribute('aria-busy')).toBe('false')
  host.querySelector('.pond').click()
  await vi.waitFor(() => expect(host.textContent).toBe('pond'))
})
