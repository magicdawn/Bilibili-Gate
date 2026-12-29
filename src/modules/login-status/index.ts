import { Panic, Result } from 'better-result'
import { proxy, useSnapshot } from 'valtio'
import { useTrackedSnapshot } from 'valtio-select'
import { fetchLoginInfo, isLoginInfo } from '$modules/bilibili/user/login-info'
import { EBiliCookieKey, getUid, parseCookie } from '$utility/cookie'
import toast from '$utility/toast'
import type { AnonymousInfo } from '$modules/bilibili/user/anonymous-info.api'
import type { LoginInfo } from '$modules/bilibili/user/login-info.api'
import type { UpMidType } from '$modules/bilibili/user/types'

export const NEED_LOGIN_MESSAGE = '需要登录B站后使用该功能! 如已完成登录, 请刷新网页重试'
export const NEED_LOGIN_SHORT_MESSAGE = '需要登录B站后使用该功能!'
export const NOT_LOGINED_ERROR_MESSAGE = '未登录'

/**
 * returns a Result resolves to `mid`
 */
export function validateLoginedMid() {
  const mid = getUid()
  if (!mid) return Result.err(new Panic({ message: NOT_LOGINED_ERROR_MESSAGE }))
  if (!getLoginStatus()) return Result.err(new Panic({ message: NOT_LOGINED_ERROR_MESSAGE }))
  return Result.ok(mid)
}

export function toastNeedLogin() {
  return toast(NEED_LOGIN_MESSAGE)
}

export function gotoLogin() {
  const href = 'https://passport.bilibili.com/login'
  location.href = href
}

export const loginStore = proxy<{ info: LoginInfo | AnonymousInfo | undefined }>({
  info: undefined,
})

export async function initLoginStore() {
  const result = await fetchLoginInfo()
  if (result.isErr()) return
  const info = result.value
  loginStore.info = info
}

export const initLoginStorePromise = initLoginStore()

function calcLoginStatus(s: typeof loginStore) {
  const checkCookie = () => {
    return !!(
      parseCookie()[EBiliCookieKey.Uid] &&
      parseCookie()[EBiliCookieKey.UidMd5] &&
      parseCookie()[EBiliCookieKey.CsrfToken]
    )
  }
  return s.info?.isLogin ?? checkCookie()
}

export function getLoginStatus() {
  return calcLoginStatus(loginStore)
}

export function useLoginStatus() {
  return useTrackedSnapshot(loginStore, calcLoginStatus)
}

export function useSelfMid() {
  return useTrackedSnapshot(loginStore, ({ info }) => {
    return isLoginInfo(info) ? info.mid : Number(getUid())
  })
}

export function useIsSelf(mid: number | undefined) {
  return useSelfMid() === mid
}

export function useSelfInfo() {
  const { info } = useSnapshot(loginStore)
  const logined = !!info?.isLogin
  let mid: UpMidType | undefined
  let avatar: string | undefined
  if (isLoginInfo(info)) {
    mid = info.mid
    avatar = info.face
  }
  return { logined, mid, avatar }
}
