import type { UpMidType } from '$modules/bilibili/user/types'

export const REG_MID_WITH_REMARK = /^(?<mid>\d+)\((?<remark>[\S ]+)\)$/
export const REG_MID = /^\d+$/

export function parseUpRepresent(author: string): Partial<{ mid: UpMidType; remark: string }> {
  if (REG_MID_WITH_REMARK.test(author)) {
    const groups = REG_MID_WITH_REMARK.exec(author)?.groups
    const mid = groups?.mid ? Number(groups?.mid) : undefined
    const remark = groups?.remark
    return { mid, remark }
  }

  // 会有纯数字的用户名么?
  if (REG_MID.test(author)) {
    return { mid: Number(author), remark: undefined }
  }

  return {}
}

export function parseFilterByAuthor(keywords: readonly string[]) {
  const blockUpMids = new Set<UpMidType>()
  const blockUpNames = new Set<string>()

  keywords.forEach((keyword) => {
    const { mid } = parseUpRepresent(keyword)
    if (mid && !Number.isNaN(mid)) {
      blockUpMids.add(mid)
    } else {
      blockUpNames.add(keyword)
    }
  })

  return { blockUpMids, blockUpNames }
}

export function parseFilterByTitle(keywords: string[] | readonly string[]) {
  const titleRegexList: RegExp[] = []
  const titleKeywordList: string[] = []
  keywords.forEach((keyword) => {
    if (keyword.startsWith('/') && keyword.endsWith('/')) {
      const regex = new RegExp(keyword.slice(1, -1), 'i')
      titleRegexList.push(regex)
    } else {
      titleKeywordList.push(keyword)
    }
  })

  function test(title: string) {
    return (
      titleKeywordList.some((keyword) => title.includes(keyword)) || titleRegexList.some((regex) => regex.test(title))
    )
  }

  return { titleKeywordList, titleRegexList, test }
}
