import { baseDebug } from '$common'
import { globalEmitter } from '$main/shared'
import { settings } from '$modules/settings'
import { getWatchlaterRedirectUrl } from './watchlater-redirect.util'

const debug = baseDebug.extend('watchlater-redirect')

export function setupWatchlaterRedirect() {
  if (!settings.videoPlayPage.redirectWatchlater) return false

  if (tryRedirect()) return true

  globalEmitter.on('navigate-success', () => {
    tryRedirect()
  })
  return false
}

function tryRedirect() {
  const redirectUrl = getWatchlaterRedirectUrl(location.href)
  if (!redirectUrl) return false

  debug('redirect to %s', redirectUrl)
  location.replace(redirectUrl)
  return true
}
