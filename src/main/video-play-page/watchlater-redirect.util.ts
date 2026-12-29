const WATCHLATER_PATHNAME_RE = /^\/list\/watchlater\/?$/
const BVID_RE = /^BV\w+$/

export function getWatchlaterRedirectUrl(href: string): string | undefined {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return undefined
  }

  if (!['www.bilibili.com', 'bilibili.com'].includes(url.hostname)) return undefined
  if (!WATCHLATER_PATHNAME_RE.test(url.pathname)) return undefined

  const bvid = url.searchParams.get('bvid')
  if (!bvid || !BVID_RE.test(bvid)) return undefined

  const target = new URL(`/video/${bvid}/`, 'https://www.bilibili.com')
  const p = Number(url.searchParams.get('p'))
  if (Number.isInteger(p) && p > 1) {
    target.searchParams.set('p', String(p))
  }
  target.hash = url.hash
  return target.href
}
