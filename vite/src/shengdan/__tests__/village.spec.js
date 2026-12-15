import { afterEach, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, reactive } from 'vue'
import AdventVillage from '../AdventVillage.vue'
import { makeWindowSong, windowScore } from '../musicBox'

const storageKey = 'christmas-adventure.village.' + new Date().getFullYear()
const days = Array.from({ length: 24 }, (_, i) => i + 1)

vi.mock('../StarGroup.vue', () => ({ default: () => null }))
let app
afterEach(() => {
  app?.unmount()
  app = null
  localStorage.removeItem(storageKey)
})

function mountVillage() {
  const el = document.createElement('div')
  const props = reactive({ onPlay: vi.fn(), onStop: vi.fn() })
  app = createApp(() => h(AdventVillage, { ...props }))
  app.mount(el)
  async function click(selector) {
    el.querySelector(selector).click()
    await nextTick()
  }
  return { el, props, click }
}

function expectScore(score, order) {
  expect(score.map((note) => note.day)).toEqual(order)
  expect(score.every((note) => note.frequency > 0)).toBe(true)
  expect(score[0].time).toBe(0)
  expect(score.every((note, i) => !i || note.time > score[i - 1].time)).toBe(true)
}

it('《铃儿响叮当》依次演奏 24 扇窗，保留第三个音后的休止', () => {
  expectScore(windowScore, days)
  expect(windowScore[3].time).toBeCloseTo(windowScore[1].time * 4)
})

it('按首次点亮顺序编曲，重读不重复，全部点亮只在末尾补齐剩余窗户', async () => {
  const { props, click } = mountVillage()
  for (const day of [17, 2, 17, 11]) {
    await click(`[data-day="${day}"]`)
  }
  await click('.window-song')
  const first = [17, 2, 11]
  expect(props.onPlay).toHaveBeenLastCalledWith(first)

  await click('.controls button')
  await click('.window-song')
  const full = [...first, ...days.filter((day) => !first.includes(day))]
  expect(props.onPlay).toHaveBeenLastCalledWith(full)
  expect(JSON.parse(localStorage.getItem(storageKey))).toEqual(full)
  expectScore(makeWindowSong(full), full)
})

const saved = [23, 5, 9]
it.each([
  ['铃儿响叮当', windowScore, 1, 2],
  ['我的旋律', makeWindowSong(saved), 23, 5],
])('演奏《%s》时只展示已播放的窗灯，结束后还原存档', async (title, score, first, second) => {
  localStorage.setItem(storageKey, JSON.stringify(saved))
  const { el, props, click } = mountVillage()
  const litDays = () =>
    Array.from(el.querySelectorAll('.is-lit, .played'), pane => Number(pane.dataset.day))

  Object.assign(props, { concert: { title, score }, beat: 1 })
  await nextTick()
  expect(litDays()).toEqual([first])
  props.beat = 2
  await nextTick()
  expect(el.querySelector('.sounding').dataset.day).toBe(String(second))
  expect(litDays()).toHaveLength(2)
  expect(JSON.parse(localStorage.getItem(storageKey))).toEqual(saved)

  await click('.performance button')
  expect(props.onStop).toHaveBeenCalledOnce()
  Object.assign(props, { concert: null, beat: 0 })
  await nextTick()
  expect(litDays()).toEqual([5, 9, 23])
  expect(JSON.parse(localStorage.getItem(storageKey))).toEqual(saved)
})
