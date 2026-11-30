import ms from 'ms'
import { wrapWithIdbCache } from '$utility/idb'
import { getSpaceAccInfo } from './space-acc-info'
import type { UpMidType } from './types'

async function __fetchUserNickname(mid: UpMidType) {
  const info = await getSpaceAccInfo(mid)
  const nickname = info?.name
  return nickname
}

export const getUserNickname = wrapWithIdbCache({
  fn: __fetchUserNickname,
  generateKey: (mid) => mid.toString(),
  tableName: 'user-nickname',
  ttl: ms('10d'),
})

export async function setNicknameCache(mid: UpMidType, nickname: string) {
  await getUserNickname.cache.set(mid.toString(), { val: nickname, ts: Date.now() })
}
