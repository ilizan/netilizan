import { afterEach, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import FullscreenButton from '../FullscreenButton.vue'

const root = document.documentElement
let app
function mount() {
  const host = document.createElement('div')
  app = createApp(FullscreenButton)
  app.mount(host)
  return host.querySelector('button')
}

afterEach(() => {
  app.unmount()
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
