import { describe, expect, it } from 'vitest'
import { EContinuePlayDirection } from '$enums'
import { buildWatchlaterVideoCardUrl } from './url'
import { WatchlaterItemsOrder } from './watchlater-enum'

const baseConfig = {
  itemsOrder: WatchlaterItemsOrder.AddTimeDesc,
  continuePlay: true,
  continuePlayDirection: EContinuePlayDirection.Normal,
  redirect: false,
}

const bvid = 'BV1ge2KzTEcn'
const aid = '117868515559685'

describe.concurrent('buildWatchlaterVideoCardUrl', () => {
  it('redirect 开启时直接返回视频页链接', () => {
    expect(
      buildWatchlaterVideoCardUrl(bvid, aid, {
        ...baseConfig,
        redirect: true,
      }),
    ).toBe(`https://www.bilibili.com/video/${bvid}/`)
  })

  it('redirect 开启且 continuePlay 关闭时仍返回视频页链接', () => {
    expect(
      buildWatchlaterVideoCardUrl(bvid, aid, {
        ...baseConfig,
        redirect: true,
        continuePlay: false,
      }),
    ).toBe(`https://www.bilibili.com/video/${bvid}/`)
  })

  it('redirect 关闭且 continuePlay 关闭时返回视频页链接', () => {
    expect(
      buildWatchlaterVideoCardUrl(bvid, aid, {
        ...baseConfig,
        continuePlay: false,
      }),
    ).toBe(`https://www.bilibili.com/video/${bvid}/`)
  })

  it.each([
    [WatchlaterItemsOrder.AddTimeDesc, EContinuePlayDirection.Normal, '1'],
    [WatchlaterItemsOrder.AddTimeDesc, EContinuePlayDirection.Reverse, '0'],
    [WatchlaterItemsOrder.AddTimeAsc, EContinuePlayDirection.Normal, '0'],
    [WatchlaterItemsOrder.AddTimeAsc, EContinuePlayDirection.Reverse, '1'],
  ])('顺序 %s + 方向 %s 生成 desc=%s', (itemsOrder, continuePlayDirection, desc) => {
    expect(
      buildWatchlaterVideoCardUrl(bvid, aid, {
        ...baseConfig,
        itemsOrder,
        continuePlayDirection,
      }),
    ).toBe(`https://www.bilibili.com/list/watchlater?bvid=${bvid}&oid=${aid}&desc=${desc}`)
  })

  it('Shuffle 顺序不生成 desc', () => {
    expect(
      buildWatchlaterVideoCardUrl(bvid, aid, {
        ...baseConfig,
        itemsOrder: WatchlaterItemsOrder.Shuffle,
      }),
    ).toBe(`https://www.bilibili.com/list/watchlater?bvid=${bvid}&oid=${aid}`)
  })

  it('无 aid 时不带 oid', () => {
    expect(buildWatchlaterVideoCardUrl(bvid, undefined, baseConfig)).toBe(
      `https://www.bilibili.com/list/watchlater?bvid=${bvid}&desc=1`,
    )
  })

  it('数字 aid 转为字符串', () => {
    expect(buildWatchlaterVideoCardUrl(bvid, 117868515559685, baseConfig)).toBe(
      `https://www.bilibili.com/list/watchlater?bvid=${bvid}&oid=117868515559685&desc=1`,
    )
  })
})
