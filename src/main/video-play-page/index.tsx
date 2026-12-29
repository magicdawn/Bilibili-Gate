import { setupForNoneHomepage } from '../shared'
import { setupCustomFavPicker } from './custom-fav-picker'
import { setupQuickLinks } from './quick-links'
import { setupVideoPlayerState } from './video-player-state'
import { setupWatchlaterRedirect } from './watchlater-redirect'

export function initVideoPlayPage() {
  if (setupWatchlaterRedirect()) return
  setupForNoneHomepage()
  return Promise.all([setupCustomFavPicker(), setupVideoPlayerState(), setupQuickLinks()])
}
