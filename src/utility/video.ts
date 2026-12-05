import dayjs from 'dayjs'
import ms from 'ms'

const secondsPerMinute = 60
const secondsPerHour = secondsPerMinute * secondsPerMinute

/**
 * '01:23' -> 83 (s)
 */
export function parseDuration(d?: string) {
  if (!d) return 0

  const units = [1, secondsPerMinute, secondsPerHour]
  const splited = d.split(':').map(Number).reverse()

  const total = splited.reduce((total, cur, index) => {
    return total + cur * units[index]
  }, 0)

  return total
}

/**
 * xx秒 -> xx:xx:xx
 */
export function formatDuration(d?: number): string {
  d ||= 0
  const pad = (num: number) => num.toString().padStart(2, '0')
  if (d >= secondsPerHour) {
    const hours = Math.floor(d / secondsPerHour)
    const rest = d % secondsPerHour
    return `${pad(hours)}:${formatDuration(rest)}`
  } else {
    const minutes = Math.floor(d / secondsPerMinute)
    const seconds = d % secondsPerMinute
    return `${pad(minutes)}:${pad(seconds)}`
  }
}

export function formatCount(count?: number) {
  if (!count) {
    if (typeof count === 'number') return '0'
    else return count
  }

  if (count <= 9999) {
    return count.toString()
  }

  // 81.0 -> 81
  const trimDotZero = (s: string) => s.replace(/\.0$/, '')

  count /= 1_0000
  if (count <= 9999) {
    const c = trimDotZero(count.toFixed(1))
    return `${c}万`
  }

  count /= 1_0000
  if (count <= 9999) {
    const c = trimDotZero(count.toFixed(1))
    return `${c}亿`
  }

  console.warn(`formatCount(count = ${count}); can not handle input`)
}

export function parseCount(str: string) {
  if (!str) return
  if (str === '-') return 0 // -弹幕, 即 0弹幕
  if (/^\d+$/.test(str)) return Number(str)
  if (/^\d+(?:\.\d+)?万$/.test(str)) return Number(str.slice(0, -1)) * 1_0000
  if (/^\d+(?:\.\d+)?亿$/.test(str)) return Number(str.slice(0, -1)) * 1_0000_0000
}

const currentYear = dayjs().format('YYYY')

export function formatTimestamp(unixTs?: number, includeTime = false) {
  if (!unixTs) return ''

  const t = dayjs.unix(unixTs)
  const extraFormat = includeTime ? ' HH:mm' : ''
  if (t.format('YYYY') === currentYear) {
    return t.format(`M-D${extraFormat}`)
  } else {
    return t.format(`YY-M-D${extraFormat}`)
  }
}

export function formatAccurateTimestamp(unixTs?: number) {
  if (!unixTs) return ''
  return dayjs.unix(unixTs).format(DayjsFormat.HyphenDateTime)
}

/**
 * zhDate:
 *   - `true`:  `2022年01月01日`
 *   - `false`: `22-1-1`
 */

export enum DayjsFormat {
  Year = 'YYYY',
  HyphenDate = 'YYYY-MM-DD',
  HyphenDateTime = 'YYYY-MM-DD HH:mm:ss',
  Time = 'HH:mm',
  VerboseTime = 'HH:mm:ss',

  ZhDisplayDateShort = 'M月D日',
  DisplayDateShort = 'M-D',
  ZhDisplayDate = 'YYYY年M月D日',
  DisplayDate = 'YY-M-D',

  Today = '今天 HH:mm',
  Yesterday = '昨天 HH:mm',
}

export function isRecentTimestamp(ts: number) {
  const yesterdayStart = dayjs().subtract(1, 'day').startOf('day').unix()
  return ts >= yesterdayStart
}

export function formatRecentTimestamp(ts: number, zhDate: boolean, includeTime: boolean) {
  if (!ts) return
  const t = dayjs.unix(ts)

  const isToday = t.format(DayjsFormat.HyphenDate) === dayjs().format(DayjsFormat.HyphenDate)
  const isTodayRecent = isToday && Date.now() - ts * 1000 <= ms('12h')
  const isYesterday = t.format(DayjsFormat.HyphenDate) === dayjs().subtract(1, 'day').format(DayjsFormat.HyphenDate)
  const isCurrentYear = t.format(DayjsFormat.Year) === dayjs().format(DayjsFormat.Year)

  if (isTodayRecent) {
    const minutes = dayjs().diff(t, 'minutes')
    const hours = dayjs().diff(t, 'hours')
    if (minutes < 1) {
      return '刚刚'
    } else if (minutes < 60) {
      return `${minutes}分钟前`
    } else {
      return `${hours}小时前`
    }
  }

  if (isToday) return t.format(DayjsFormat.Today)
  if (isYesterday) return t.format(DayjsFormat.Yesterday)

  const formatSuffix = includeTime ? ' ' + DayjsFormat.Time : ''
  if (isCurrentYear) {
    return t.format((zhDate ? DayjsFormat.ZhDisplayDateShort : DayjsFormat.DisplayDateShort) + formatSuffix)
  } else {
    return t.format((zhDate ? DayjsFormat.ZhDisplayDate : DayjsFormat.DisplayDate) + formatSuffix)
  }
}

// https://socialsisteryi.github.io/bilibili-API-collect/docs/video/attribute_data.html#state%E5%AD%97%E6%AE%B5%E5%80%BC-%E7%A8%BF%E4%BB%B6%E7%8A%B6%E6%80%81
export const VideoStateMap: Record<string, string> = {
  '1': '橙色通过',
  '0': '开放浏览',
  '-1': '待审',
  '-2': '被打回',
  '-3': '网警锁定',
  '-4': '被锁定',
  '-5': '管理员锁定',
  '-6': '修复待审',
  '-7': '暂缓审核',
  '-8': '补档待审',
  '-9': '等待转码',
  '-10': '延迟审核',
  '-11': '视频源待修',
  '-12': '转储失败',
  '-13': '允许评论待审',
  '-14': '临时回收站',
  '-15': '分发中',
  '-16': '转码失败',
  '-20': '创建未提交',
  '-30': '创建已提交',
  '-40': '定时发布',
  '-100': '用户删除',
}

// string: invalid reason
// undefined: it's valid
export function getVideoInvalidReason(state: number | undefined): string | undefined {
  if (state === undefined) return // unkown
  if (state >= 0) return // valid
  return VideoStateMap[state]
}
