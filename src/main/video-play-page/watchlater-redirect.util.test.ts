import { describe, expect, it } from 'vitest'
import { getWatchlaterRedirectUrl } from './watchlater-redirect.util'

describe.concurrent('watchlater-redirect', () => {
  it('redirects watchlater video url to video play page', () => {
    expect(
      getWatchlaterRedirectUrl(
        'https://www.bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn&oid=117868515559685&vd_source=9aa8be4f24f68b0edaf877a7955b39c2',
      ),
    ).toBe('https://www.bilibili.com/video/BV1ge2KzTEcn/')
  })

  it('keeps p when > 1', () => {
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn&p=2')).toBe(
      'https://www.bilibili.com/video/BV1ge2KzTEcn/?p=2',
    )
  })

  it('drops p when <= 1 or invalid', () => {
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn&p=1')).toBe(
      'https://www.bilibili.com/video/BV1ge2KzTEcn/',
    )
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn&p=0')).toBe(
      'https://www.bilibili.com/video/BV1ge2KzTEcn/',
    )
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn&p=1.5')).toBe(
      'https://www.bilibili.com/video/BV1ge2KzTEcn/',
    )
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn&p=abc')).toBe(
      'https://www.bilibili.com/video/BV1ge2KzTEcn/',
    )
  })

  it('keeps hash', () => {
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn#reply123')).toBe(
      'https://www.bilibili.com/video/BV1ge2KzTEcn/#reply123',
    )
  })

  it('supports trailing slash and bare domain', () => {
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater/?bvid=BV1ge2KzTEcn')).toBe(
      'https://www.bilibili.com/video/BV1ge2KzTEcn/',
    )
    expect(getWatchlaterRedirectUrl('https://bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn')).toBe(
      'https://www.bilibili.com/video/BV1ge2KzTEcn/',
    )
  })

  it('returns undefined for invalid urls', () => {
    expect(getWatchlaterRedirectUrl('not-a-url')).toBeUndefined()
  })

  it('returns undefined when bvid is missing or invalid', () => {
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater')).toBeUndefined()
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?oid=117868515559685')).toBeUndefined()
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?bvid=av123')).toBeUndefined()
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater?bvid=BV')).toBeUndefined()
  })

  it('returns undefined for non-matching pages / hosts', () => {
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/video/BV1ge2KzTEcn/?bvid=BV1ge2KzTEcn')).toBeUndefined()
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/watchlater2?bvid=BV1ge2KzTEcn')).toBeUndefined()
    expect(getWatchlaterRedirectUrl('https://www.bilibili.com/list/123?bvid=BV1ge2KzTEcn')).toBeUndefined()
    expect(getWatchlaterRedirectUrl('https://space.bilibili.com/list/watchlater?bvid=BV1ge2KzTEcn')).toBeUndefined()
    expect(getWatchlaterRedirectUrl('https://evil.com/list/watchlater?bvid=BV1ge2KzTEcn')).toBeUndefined()
  })
})
