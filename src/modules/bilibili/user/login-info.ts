/**
 * https://api.bilibili.com/x/web-interface/nav
 */

import { Result } from 'better-result'
import { request, WebApiError } from '$request'
import type { AnonymousInfo, AnonymousInfoJson } from './anonymous-info.api'
import type { LoginInfo, LoginInfoJson } from './login-info.api'

export function fetchLoginInfo() {
  return Result.gen(async function* () {
    const resp = yield* await request.safeGet<LoginInfoJson | AnonymousInfoJson>('/x/web-interface/nav', {
      withCredentials: true,
    })
    const json = yield* WebApiError.validateAxiosResponse(resp)
    return Result.ok(json.data)
  })
}

export function isLoginInfo(info: LoginInfo | AnonymousInfo | undefined): info is LoginInfo {
  return !!info && 'mid' in info
}
