import { WatchlaterItemsOrder } from './watchlater-enum'
import type { Settings } from '$modules/settings'

type WatchlaterUrlConfig = Pick<
  Settings['watchlater'],
  'itemsOrder' | 'continuePlay' | 'continuePlayDirection' | 'redirect'
>

export function buildWatchlaterVideoCardUrl(
  bvid: string,
  aid: string | number | undefined,
  config: WatchlaterUrlConfig,
) {
  const { itemsOrder, continuePlay, continuePlayDirection, redirect } = config

  if (redirect || !continuePlay) return `https://www.bilibili.com/video/${bvid}/`

  const params = new URLSearchParams({ bvid })
  if (aid) params.set('oid', String(aid))

  // 观察到 desc=1 会被移除;
  // viewing desc
  if (itemsOrder === WatchlaterItemsOrder.AddTimeDesc) {
    params.set('desc', continuePlayDirection === 'normal' ? '1' : '0')
  }
  // viewing asc
  else if (itemsOrder === WatchlaterItemsOrder.AddTimeAsc) {
    params.set('desc', continuePlayDirection === 'normal' ? '0' : '1')
  }

  return `https://www.bilibili.com/list/watchlater?${params.toString()}`
}
