import { useMemo } from 'react'
import { useSnapshot } from 'valtio'
import { settings } from '$modules/settings'
import { parseFilterByAuthor } from './parse'
import type { UpMidType } from '$modules/bilibili/user/types'

export function useInFilterByAuthorList(authorMid?: UpMidType) {
  const { enabled, keywords } = useSnapshot(settings.filter.byAuthor)
  const { blockUpMids } = useMemo(() => parseFilterByAuthor(keywords), [keywords])
  if (!authorMid) return false
  return enabled && blockUpMids.has(authorMid)
}
