import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import FullscreenButton from '../FullscreenButton.vue'
import GameNavigation from '../GameNavigation.vue'

const root = document.documentElement
let app
function mount() {
  const host = document.createElement('div')
  app = createApp(FullscreenButton)
  app.mount(host)
  return host.querySelector('button')
}

function mountNavigation() {
  const host = document.body.appendChild(document.createElement('div'))
  app = createApp(() => h(GameNavigation, null, () => h('a', { href: '/' }, '返回首页')))
  app.mount(host)
  return host
}

afterEach(() => {
  app.unmount()
  document.body.replaceChildren()
  delete root.requestFullscreen
  delete root.webkitRequestFullscreen
  delete document.fullscreenEnabled
  delete document.fullscreenElement
  delete document.exitFullscreen
  delete document.webkitFullscreenEnabled
  delete document.webkitFullscreenElement
  delete document.webkitExitFullscreen
})

it('浏览器不支持全屏时隐藏按钮', () => {
  expect(mount()).toBeNull()
})

it.each([
  ['fullscreenEnabled', 'fullscreenElement', 'fullscreenchange'],
  ['webkitFullscreenEnabled', 'webkitFullscreenElement', 'webkitfullscreenchange'],
])('纯净模式只在全屏可用，退出全屏后自动恢复首页入口（%s）', async (enabled, element, event) => {
  document[enabled] = true
  const host = mountNavigation()
  const link = host.querySelector('a')
  const toggle = () => host.querySelector('button[aria-label="纯净模式"]')
  async function change(value) {
    document[element] = value
    document.dispatchEvent(new Event(event))
    await nextTick()
  }

  expect(toggle()).toBeNull()
  await change(root)
  expect(toggle().getAttribute('aria-pressed')).toBe('false')
  toggle().click()
  await nextTick()
  expect(toggle().getAttribute('aria-pressed')).toBe('true')
  expect(link.closest('[inert]')).toBeTruthy()
  expect(getComputedStyle(link).visibility).toBe('hidden')
  toggle().click()
  await nextTick()
  expect(getComputedStyle(link).visibility).toBe('visible')

  toggle().click()
  await nextTick()
  await change(null)
  expect(toggle()).toBeNull()
  expect(link.closest('[inert]')).toBeNull()
  expect(getComputedStyle(link).visibility).toBe('visible')
  await change(root)
  expect(toggle().getAttribute('aria-pressed')).toBe('false')
})

it('从全屏首页进入游戏时直接显示纯净模式开关，默认关闭', () => {
  document.fullscreenEnabled = true
  document.fullscreenElement = root
  const host = mountNavigation()
  expect(host.querySelector('button').getAttribute('aria-pressed')).toBe('false')
  expect(getComputedStyle(host.querySelector('a')).visibility).toBe('visible')
})

it('以浏览器事件为准，切换页面和系统退出全屏时同步按钮', async () => {
  document.fullscreenEnabled = true
  root.requestFullscreen = vi.fn()
  document.exitFullscreen = vi.fn()
  const button = mount()
  button.click()
  expect(root.requestFullscreen).toHaveBeenCalledWith({ navigationUI: 'hide' })
  expect(button.title).toBe('进入全屏')

  document.fullscreenElement = root
  document.dispatchEvent(new Event('fullscreenchange'))
  await nextTick()
  expect(button.title).toBe('退出全屏')
  app.unmount()
  const nextButton = mount()
  expect(nextButton.title).toBe('退出全屏')
  nextButton.click()
  expect(document.exitFullscreen).toHaveBeenCalledOnce()
  document.fullscreenElement = null
  document.dispatchEvent(new Event('fullscreenchange'))
  await nextTick()
  expect(nextButton.getAttribute('aria-label')).toBe('进入全屏')
})

it('旧版 WebKit 使用带前缀的全屏接口和事件', async () => {
  document.webkitFullscreenEnabled = true
  root.webkitRequestFullscreen = vi.fn()
  document.webkitExitFullscreen = vi.fn()
  const button = mount()
  button.click()
  expect(root.webkitRequestFullscreen).toHaveBeenCalledOnce()
  document.webkitFullscreenElement = root
  document.dispatchEvent(new Event('webkitfullscreenchange'))
  await nextTick()
  expect(button.title).toBe('退出全屏')
  button.click()
  expect(document.webkitExitFullscreen).toHaveBeenCalledOnce()
})
