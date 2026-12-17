import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import WishGame from '../wish/WishGame.vue'
import { photoColour, postcard, saveCard } from '../wish/painting'

const scene = vi.hoisted(() => ({
  clear: vi.fn(), launch: vi.fn((_, explode) => explode?.()), render: vi.fn(), destroy: vi.fn(),
}))
vi.mock('../wish/sky', () => ({ createSky: () => scene }))
vi.mock('../wish/sound', () => ({
  createWishSound: () => ({
    start: vi.fn(), effect: vi.fn(), level: () => 0, destroy: vi.fn(), pause: vi.fn(),
  }),
}))
vi.mock('../wish/painting', async importOriginal => ({
  ...await importOriginal(),
  readPhoto: async () => document.createElement('canvas'),
  postcard: vi.fn(),
  portrait: vi.fn(),
  saveCard: vi.fn(),
}))

let app, host, frame
const find = selector => host.querySelector(selector)
async function tap(selector) {
  // Vue ignores bubbled events timestamped at or before listener attachment.
  vi.advanceTimersByTime(1)
  find(selector).click()
  await nextTick()
}
async function tick(ms) {
  for (let t = 0; t < ms; t += 100) {
    vi.advanceTimersByTime(100)
    frame(performance.now())
    await nextTick()
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  vi.stubGlobal('Audio', class {
    pause() {}
    async play() {}
    removeAttribute() {}
  })
  vi.stubGlobal('requestAnimationFrame', cb => { frame = cb; return 1 })
  vi.stubGlobal('cancelAnimationFrame', () => { frame = null })
  host = document.createElement('div')
  app = createApp(WishGame)
  app.component('RouterLink', { template: '<a><slot/></a>' })
  app.mount(host)
  Object.defineProperties(find('.sky'), { clientWidth: { value: 1024 }, clientHeight: { value: 768 } })
})

afterEach(() => {
  app.unmount()
  expect(frame).toBeNull()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

it('取色只考虑可见的鲜艳色，灰色照片沿用原烟花颜色', () => {
  const pixels = new Uint8ClampedArray([126,126,126,255, 255,0,0,0, 0,80,240,255])
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage() {}, getImageData: () => ({ data:pixels }),
  })
  expect(photoColour({}, 4)).toBe(1)
  pixels[11] = 0
  expect(photoColour({}, 4)).toBe(4)
})

async function openCard() {
  for (let i=0; i<5; i++) await tap('.sky')
  await tap('.start-show')
  await tap('.skip')
  expect(find('.card')).toBeTruthy()
}

it('点满五星后仍可连续放烟花，主动开始演出时只重放最近五朵', async () => {
  for (let i=0; i<4; i++) await tap('.sky')
  expect(find('.start-show')).toBeNull()
  await tap('.sky')
  await tick(5000)
  expect(find('main').dataset.phase).toBe('draw')
  expect(find('.wish-button')).toBeNull()
  for (let i=0; i<7; i++) await tap('.sky')
  expect(scene.launch).toHaveBeenCalledTimes(12)
  expect(host.querySelectorAll('.stars button:enabled')).toHaveLength(5)
  const recent = scene.launch.mock.calls.slice(-5).map(([drawing]) => drawing)
  expect(recent.map(d => d.colour)).toEqual([2, 3, 4, 0, 1])
  await tap('.stars button')
  expect(scene.launch.mock.lastCall[0]).toBe(recent[0])
  await tap('.start-show')
  await tick(100)
  expect(scene.launch.mock.lastCall[0].path).toBe(recent[0].path)
  await tap('.skip')
  expect(postcard.mock.lastCall[2]).toEqual(recent)
  await tap('.card')
  expect(find('.start-show')).toBeNull()
  await tap('.sky')
  expect(scene.launch.mock.lastCall[0].colour).toBe(0)
})

it.each(['.card', '.sky', '.actions'])('点击贺卡或空白处 %s 后回到画烟花界面，不误点亮星星', async selector => {
  await openCard()
  await tap(selector)
  expect(find('.card')).toBeNull()
  expect(find('main').dataset.phase).toBe('draw')
  expect(find('.stars button:enabled')).toBeNull()
  await tap('.sky')
  expect(host.querySelectorAll('.stars button:enabled')).toHaveLength(1)
})

it('在贺卡上打开设置、保存、重看都不会误触再玩', async () => {
  await openCard()
  const card = find('.card')
  const dialog = find('dialog')
  dialog.showModal = vi.fn()
  dialog.close = () => dialog.dispatchEvent(new Event('close'))
  await tap('.album span')
  await tap('dialog input[type=text]')
  await tap('dialog')
  expect(find('.card')).toBe(card)
  await tap('.save')
  expect(saveCard).toHaveBeenCalledWith(card)
  expect(find('.card')).toBe(card)
  await tap('.actions button:first-child')
  expect(find('main').dataset.phase).toBe('show')
})

it('五幅画、照片和祝福一起进入演出和贺卡，重放不增加星星，重玩保留设置', async () => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage() {}, getImageData: () => ({ data:[] }),
  })
  const dialog = find('dialog')
  dialog.showModal = vi.fn()
  dialog.close = () => dialog.dispatchEvent(new Event('close'))
  await tap('.album')
  expect(frame).toBeNull()
  const picker = find('input[type=file]')
  Object.defineProperty(picker,'files',{ value: [new File([], 'test.jpg')] })
  picker.dispatchEvent(new Event('change'))
  const name = find('input[type=text]')
  name.value = '星星'
  name.dispatchEvent(new Event('input'))
  await vi.advanceTimersByTimeAsync(1)
  expect(find('.ok').disabled).toBe(false)
  await tap('.ok')
  expect(frame).toBeTypeOf('function')
  for (let i=0; i<5; i++) {
    find('.sky').dispatchEvent(new KeyboardEvent('keydown',{ key:'Enter' }))
    await nextTick()
    if (i === 0) await tap('.stars button')
    expect(host.querySelectorAll('.stars button:enabled')).toHaveLength(i+1)
    expect(find('.memory')).toBeTruthy()
  }
  await tick(2500)
  expect(find('.memory')).toBeNull()
  await tap('.start-show')
  expect(find('main').dataset.phase).toBe('show')
  await tick(13300)
  expect(find('main').dataset.phase).toBe('card')
  expect(postcard).toHaveBeenCalled()
  const [, , drawings, photos, greeting] = postcard.mock.lastCall
  expect(drawings).toHaveLength(5)
  expect(photos).toHaveLength(1)
  expect(greeting).toBe('星星，生日快乐！')
  await tap('.actions button:last-child')
  expect(find('main').dataset.phase).toBe('draw')
  expect(find('.stars button:enabled')).toBeNull()
  expect(find('.album small').textContent).toBe('1')
})
