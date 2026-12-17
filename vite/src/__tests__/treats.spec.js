import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import Ice from '../treats/ice/Game.vue'
import Pizza from '../treats/pizza/Game.vue'
import Juice from '../treats/juice/Game.vue'

vi.mock('../game/useAudio', () => ({ useAudio: () => ({ muted: false, play: vi.fn(), toggle: vi.fn() }) }))
vi.mock('canvas-confetti', () => ({ default: { create: () => Object.assign(vi.fn(), { reset: vi.fn() }) } }))

let app, host
beforeEach(() => {
  vi.useFakeTimers()
  host = document.createElement('div')
})
afterEach(() => {
  app.unmount()
  vi.useRealTimers()
})

function mount(game) {
  app = createApp(game)
  app.component('RouterLink', { template: '<a><slot/></a>' })
  app.mount(host)
}

const find = selector => host.querySelector(selector)
const phase = () => find('main').dataset.phase
async function tap(selector) {
  find(selector).click()
  await nextTick()
}

it.each([['冰淇淋', Ice], ['披萨', Pizza], ['果汁', Juice]])('%s 可以自由配料、完成加工、分享并重玩', async (_, game) => {
  mount(game)
  await tap('.finish')
  expect(phase()).toBe('make')
  await tap('.bell')
  expect(find('.undo').disabled).toBe(false)
  await tap('.undo')
  expect(find('.undo').disabled).toBe(true)
  await tap('.choices button')
  await tap('.tabs button:nth-child(2)')
  await tap('.choices button:nth-child(2)')
  await tap('.finish')
  expect(phase()).toBe('special')
  for (let step = 1; step <= 3; step++) {
    await tap('.next')
    await tap('.plate')
    expect(host.querySelectorAll('.dots .empty')).toHaveLength(3 - step)
    await vi.advanceTimersByTimeAsync(800)
  }
  expect(phase()).toBe('feed')
  for (const selector of ['.chef', '.plate', '.next']) {
    await tap(selector)
    await tap('.next')
    expect(find('.bite')).toBeTruthy()
    await vi.advanceTimersByTimeAsync(600)
  }
  expect(phase()).toBe('end')
  expect(find('.reward')).toBeTruthy()
  await tap('.next')
  expect(phase()).toBe('make')
  expect(find('.undo').disabled).toBe(true)
  expect(find('.tabs button').getAttribute('aria-pressed')).toBe('true')
})

it('连续放入超过四十份配料，仍能撤回到最初的空盘并重新制作', async () => {
  mount(Pizza)
  for (let i = 0; i < 43; i++) await tap('.choices button')
  for (let i = 0; i < 40; i++) await tap('.undo')
  expect(find('.undo').disabled).toBe(true)
  expect(find('.plate .drop')).toBeNull()
  await tap('.choices button')
  await tap('.finish')
  expect(phase()).toBe('special')
})
