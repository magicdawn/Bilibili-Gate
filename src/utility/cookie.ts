import memoizeOne from 'memoize-one'
import toast from './toast'
import type { UpMidType } from '$modules/bilibili/user/types'

export const parseCookieStr = memoizeOne((documentCookieStr: string): Record<string, string> => {
  const cookies: Record<string, string> = {}
  documentCookieStr
    .split(';')
    .map((pair) => pair.trim())
    .filter(Boolean)
    .forEach((pair) => {
      const [key, val] = pair
        .split('=')
        .map((s) => s.trim())
        .filter(Boolean)
      if (!key) return
      cookies[key] = val
    })
  return cookies
})

export function parseCookie() {
  return parseCookieStr(document.cookie)
}

export enum EBiliCookieKey {
  CsrfToken = 'bili_jct',
  Uid = 'DedeUserID',
  UidMd5 = 'DedeUserID__ckMd5',
}

export function getCsrfToken(): string {
  const csrfToken = parseCookie()[EBiliCookieKey.CsrfToken]
  if (!csrfToken) {
    toast('找不到 csrf token, 请检查是否登录')
    throw new Error('找不到 csrf token, 请检查是否登录')
  }
  return csrfToken
}

export function getUid(): UpMidType {
  const s = parseCookie()[EBiliCookieKey.Uid]
  return s ? Number(s) : 0 // 无意义的 0
}
