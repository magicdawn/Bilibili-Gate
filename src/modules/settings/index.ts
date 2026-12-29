import { cloneDeep, isNil } from 'es-toolkit'
import { get, set } from 'es-toolkit/compat'
import { proxy, snapshot, subscribe, useSnapshot, type UseSnapshotOptions } from 'valtio'
import { baseDebug, IN_BILIBILI_HOMEPAGE } from '$common'
import { EVideoLinkOpenMode } from '$components/VideoCard/index.shared'
import { EContinuePlayDirection, EGridDisplayMode, ESidebarAlign, ETab, ETwoColumnModeAlign } from '$enums'
import { reciveGmValueUpdatesFromOtherTab } from '$modules/gm'
import { WatchlaterItemsOrder } from '$modules/rec-services/watchlater/watchlater-enum'
import { getLeafPaths, type BooleanPaths, type LeafPaths, type ListPaths } from '$utility/object-paths'
import toast from '$utility/toast'
import { saveToDraft } from './cloud-backup'
import type { Get, PartialDeep, ReadonlyDeep } from 'type-fest'

const debug = baseDebug.extend('settings')

/* #region initialSettings */
// 命名: 模块/tab + 场景 + 功能
export const initialSettings = {
  accessKey: '',
  accessKeyExpireAt: 0,

  // 全屏模式
  // @history
  //  - 2024-03-18 bili-feed4 以前的内测首页现在是默认首页, 这里更名为全屏模式, 默认为 true
  pureRecommend: true,

  /**
   * ETab.app-recommend
   */
  appRecommend: {
    enableTabbarQuickSwitch: true,
    addOtherTabContents: false, // this flag will results MUCH more requests
    anonymousFetch: false,
  },

  /**
   * ETab.pc-recommend
   */
  pcRecommend: {
    enableTabbarQuickSwitch: true,
    anonymousFetch: false,
  },

  /**
   * 查看更多, aka ModalFeed
   */

  // ModalFeed.全屏
  modalFeedFullScreen: false,

  /**
   * Video Grid
   */
  grid: {
    // custom grid | default grid
    useCustomGrid: true,

    // mode, why repeat `grid`, for deconstruct
    gridDisplayMode: EGridDisplayMode.NormalGrid,

    // extra
    twoColumnModeAlign: ETwoColumnModeAlign.Center,

    // 手动指定
    enableForceColumn: false,
    forceColumnCount: 4,

    // 卡片最小宽度, 虽然是卡片, 但其实是网格布局
    cardMinWidth: 320,

    // row gap
    enableForceRowGap: false,
    forceRowGap: 25,
  },

  /**
   * Video Card
   */
  videoCard: {
    // action buttons
    actions: {
      openInPipWindow: false,
      showLargePreview: true,
    },

    // current largePreview: videoPreview
    videoPreview: {
      useMp4: true, // mp4 | dash (mp4: single video, dash: video only, no audio)
      useScale: false, // scale effect
      useVideoCardAsTrigger: false, // video card as trigger, v0.31.0 第一个版本就是这样的, 后改为 ActionButton
      usePreferredCdn: true,
      addTo: {
        searchPage: true,
        defaultHomepage: true,
      },
    },

    imgPreview: {
      enabled: true,

      // 自动开始预览: 按键选择
      autoPreviewWhenKeyboardSelect: false,

      // 自动开始预览: 鼠标悬浮; 不再跟随鼠标位置, 默认: 跟随鼠标
      autoPreviewWhenHover: true,

      // 多选时禁用
      disableWhenMultiSelecting: true,
    },
  },

  // 自动预览: 更新间隔
  // 跳跃式(400) 连续式(700)
  autoPreviewUpdateInterval: 700,

  // hover 延时
  useDelayForHover: false,

  // 启用侧边栏
  enableSidebar: true,
  sidebarAlign: ESidebarAlign.Right,

  /**
   * tab=dynamic-feed
   */
  dynamicFeed: {
    showLive: true, // 在动态中显示直播
    videoOnly: false, // type:all | type:video
    showSelf: false, // 我自己的动态, UP 实用

    followGroup: {
      enabled: true, // 下拉筛选支持 - 关注分组
      forceUseMergeTimelineIds: [] as number[],
    },

    whenViewAll: {
      enableHideSomeContents: false, // 在「全部」动态中隐藏 UP 的动态 & 在「全部」动态中隐藏此分组的动态
      hideIds: [] as string[], // `up:${mid}` | `follow-group:${id}`
    },

    advancedFilter: false,
    __internal: {
      cacheAllItemsEntry: false,
      cacheAllItemsUpMids: [] as string[], // enable for these up
      externalFilterInput: false, // more convenient
    },
  },

  /**
   * tab=watchlater
   */
  watchlater: {
    // grid display
    addSeparator: true, // 添加 "近期" / "更早" 分割线
    itemsOrder: WatchlaterItemsOrder.AddTimeDesc, // 顺序
    enableTabbarQuickSwitch: true,

    // 连续播放 https://www.bilibili.com/list/watchlater?bvid=&oid=
    continuePlay: true,
    continuePlayDirection: EContinuePlayDirection.Normal,

    // 稍后再看重定向: 点开视频直接进入普通视频页
    redirect: false,
  },

  /**
   * tab=fav
   */
  fav: {
    // useShuffle: false, // 打乱顺序
    addSeparator: true, // 收藏夹分割线
    excludedFolderIds: [] as string[], // 忽略的收藏夹
    useCustomFavPicker: {
      onPlayPage: false,
    },
    sidebar: {
      autoReveal: true,
    },
  },

  /**
   * tab=popular-general
   */
  popularGeneralUseAnonymous: false, // without credentials

  /**
   * tab=popular-weekly
   */
  popularWeeklyUseShuffle: false, // shuffle

  /**
   * tab=live
   */

  /**
   * tab=space-upload
   */
  spaceUpload: {
    showVol: false,
    useSyncFilterTextFromSearchText: false,
    // 连续播放 https://www.bilibili.com/list/:mid/?sort_field=pubtime&tid=0&oid=:avid&bvid=:bvid
    continuePlay: false,
    continuePlayDirection: EContinuePlayDirection.Normal,
    // 直接查看合集
    useCollectionUrl: false,
  },

  /**
   * tab=history
   */
  history: {
    tabbarViewSmallControlSize: true,
    confirmBeforeDelete: true,
  },

  /**
   * 过滤器模块
   */
  filter: {
    enabled: true,

    // 时长
    minDuration: {
      enabled: false,
      value: 60, // 60s
    },

    // 最少播放次数
    minPlayCount: {
      enabled: false,
      value: 10000,
    },

    // 最少弹幕条数
    minDanmakuCount: {
      enabled: false,
      value: 10,
    },

    // 已关注豁免
    exemptForFollowed: {
      video: true,
      // 图文也是有 rcmd_reason = '已关注' 的
      picture: true,
    },

    // filter out goto = 'picture' | 'bangumi'
    hideGotoTypePicture: false,
    hideGotoTypeBangumi: false,

    byAuthor: {
      enabled: false,
      keywords: [] as string[],
    },
    byTitle: {
      enabled: false,
      keywords: [] as string[],
    },

    // dynamic-feed
    dfByTitle: {
      enabled: false,
      keywords: [] as string[],
    },
    dfHideOpusMids: {
      enabled: false,
      keywords: [] as string[],
    },
  },

  /**
   * 外观
   */
  style: {
    general: {
      popoverBorderColorUseColorPrimary: false,
    },

    pureRecommend: {
      // sticky tabbar
      useStickyTabbar: true,

      // expand-to-full-width & box-shadow
      stickyTabbarShadow: false,

      // bg1
      useWhiteBackground: true,

      // 隐藏顶部分区
      hideTopChannel: false,
    },

    videoCard: {
      // 使用卡片模式
      // inspired by https://ai.taobao.com
      useBorder: true,
      useBorderOnlyOnHover: true,
      useBoxShadow: false,
    },
  },

  /**
   * 颜色主题
   */
  theme: '',
  colorPickerThemeSelectedColor: '', // 自定义颜色

  /**
   * 功能
   */

  // 备份
  backupSettingsToArticleDraft: false,

  // 默认打开模式
  videoLinkOpenMode: EVideoLinkOpenMode.Normal,

  pipWindow: {
    defaultLocked: true, // 小窗默认锁定
    autoWebFullscreen: true, // 自动网页全屏
  },

  /**
   * 隐藏的 tab, 使用黑名单, 功能迭代之后新增的 tab, 默认开启.
   * 如果使用白名单, 新增的 tab 会被隐藏
   */
  hidingTabKeys: [ETab.KeepFollowOnly, ETab.Live, ETab.Liked] satisfies ETab[] as ETab[],
  customTabKeysOrder: [] satisfies ETab[] as ETab[],
  showBackForwardButtons: false,

  /**
   * multi-select module
   */
  multiSelect: {
    clearWhenExit: true,
    showIcon: true,
  },

  /**
   * video-play-page
   */
  videoPlayPage: {
    addQuickLinks: false,
  },

  /**
   * internal
   */
  __internalEnableCopyBvidInfo: false, // ContextMenu | Button
  __internalAddTabbarCopyBvidButton: false,
  __internalHotSubUseDropdown: false,
  __internalRecTabRenderAsSegments: false,
}
/* #endregion */

export type Settings = typeof initialSettings
export const settings = proxy(cloneDeep(initialSettings))

export type LeafSettingsPath = LeafPaths<Settings>
export type BooleanSettingsPath = BooleanPaths<Settings>
export type ListSettingsPath = ListPaths<Settings>

export const allowedLeafSettingsPaths = getLeafPaths(initialSettings)
export const internalBooleanPaths = allowedLeafSettingsPaths.filter(
  (p) => p.includes('__internal') && typeof get(initialSettings, p) === 'boolean',
) as BooleanSettingsPath[]
debug('allowedLeafSettingsPaths = %O, internalBooleanPaths = %O', allowedLeafSettingsPaths, internalBooleanPaths)

export function useSettingsSnapshot(options?: UseSnapshotOptions) {
  return useSnapshot(settings, options)
}

export function getSettingsSnapshot() {
  return snapshot(settings)
}

/**
 * storage
 */
const storageKey = `settings`

export async function loadSettingsFromGmStorage(): Promise<PartialDeep<Settings>> {
  const saved = await GM.getValue<Settings>(storageKey)
  if (!saved || typeof saved !== 'object') return {}
  runSettingsMigration(saved)
  return pickSettings(saved, allowedLeafSettingsPaths).pickedSettings
}

export async function loadAndSetup() {
  const val = await loadSettingsFromGmStorage()
  updateSettings(val)

  // persist when config change
  subscribe(settings, () => {
    _onSettingsChange()
  })

  // replace memory-settings when other tabs change
  reciveGmValueUpdatesFromOtherTab<PartialDeep<Settings>>({
    storageKey,
    setPersist(val) {
      _persist = val
    },
    onUpdate(newValue) {
      updateSettings(newValue)
    },
  })
}

async function _onSettingsChange() {
  const snap = cloneDeep(snapshot(settings))
  await _saveToGmStorage(snap)
  await saveToDraft(snap) // http backup
}

let _persist = true
async function _saveToGmStorage(snap: ReadonlyDeep<PartialDeep<Settings>>) {
  if (!_persist) return
  await GM.setValue(storageKey, snap)
}

// #region modify settings
export function updateSettings(payload: PartialDeep<Settings>) {
  const { pickedPaths } = pickSettings(payload, allowedLeafSettingsPaths)
  for (const p of pickedPaths) {
    const v = get(payload, p)
    set(settings, p, v)
  }
}

export function resetSettings() {
  return updateSettings(initialSettings)
}
// #endregion

// #region helper

/**
 * this function mutates `val`
 */
export function runSettingsMigration(val: object | undefined) {
  if (!val) return

  // from v0.28.2, remove after several releases
  const config: Array<[configPath: LeafSettingsPath, legacyConfigPath: string]> = [
    ['dynamicFeed.showLive', 'dynamicFeedShowLive'],
    ['dynamicFeed.followGroup.enabled', 'dynamicFeedFollowGroupEnabled'],
    ['dynamicFeed.followGroup.forceUseMergeTimelineIds', 'dynamicFeedFollowGroupForceUseMergeTimelineIds'],
    ['dynamicFeed.whenViewAll.enableHideSomeContents', 'dynamicFeedWhenViewAllEnableHideSomeContents'],
    ['dynamicFeed.whenViewAll.hideIds', 'dynamicFeedWhenViewAllHideIds'],
    // ['dynamicFeed.advancedSearch', 'dynamicFeedAdvancedSearch'],

    // ['fav.useShuffle', 'favUseShuffle'],
    ['fav.addSeparator', 'favAddSeparator'],
    ['fav.excludedFolderIds', 'favExcludedFolderIds'],

    ['filter.enabled', 'filterEnabled'],
    ['filter.minPlayCount.enabled', 'filterMinPlayCountEnabled'],
    ['filter.minPlayCount.value', 'filterMinPlayCount'],
    ['filter.minDuration.enabled', 'filterMinDurationEnabled'],
    ['filter.minDuration.value', 'filterMinDuration'],
    ['filter.exemptForFollowed.video', 'exemptForFollowedVideo'],
    ['filter.exemptForFollowed.picture', 'exemptForFollowedPicture'],
    ['filter.hideGotoTypePicture', 'filterOutGotoTypePicture'],
    ['filter.hideGotoTypeBangumi', 'filterOutGotoTypeBangumi'],
    ['filter.byAuthor.enabled', 'filterByAuthorNameEnabled'],
    ['filter.byAuthor.keywords', 'filterByAuthorNameKeywords'],
    ['filter.byTitle.enabled', 'filterByTitleEnabled'],
    ['filter.byTitle.keywords', 'filterByTitleKeywords'],

    // ['style.general.videoSourceTabStandardHeight', 'styleUseStandardVideoSourceTab'],
    ['style.pureRecommend.useStickyTabbar', 'styleUseStickyTabbarInPureRecommend'],
    // ['style.pureRecommend.useCustomGrid', 'styleUseCustomGrid'],
    ['style.pureRecommend.useWhiteBackground', 'styleUseWhiteBackground'],
    ['style.pureRecommend.hideTopChannel', 'styleHideTopChannel'],
    ['style.videoCard.useBorder', 'styleUseCardBorder'],
    ['style.videoCard.useBorderOnlyOnHover', 'styleUseCardBorderOnlyOnHover'],
    ['style.videoCard.useBoxShadow', 'styleUseCardBoxShadow'],
    // 2025-04-23
    ['pipWindow.defaultLocked', 'pipWindowDefaultLocked'],

    // 2025-11-02
    ['videoCard.imgPreview.autoPreviewWhenKeyboardSelect', 'autoPreviewWhenKeyboardSelect'],
    ['videoCard.imgPreview.autoPreviewWhenHover', 'autoPreviewWhenHover'],

    // 2025-12-13
    ['grid.useCustomGrid', 'style.pureRecommend.useCustomGrid'],

    // 2025-12-23: fix typo
    ['grid.enableForceColumn', 'grid.enableForceCoumn'],

    // 2026-01-06: unify term to `filter` for client side (filter / search etc)
    ['dynamicFeed.advancedFilter', 'dynamicFeedAdvancedSearch'],
    ['dynamicFeed.advancedFilter', 'dynamicFeed.advancedSearch'],

    // 2026-05-12: watchlater deep keys
    ['watchlater.addSeparator', 'watchlaterAddSeparator'],
    ['watchlater.itemsOrder', 'watchlaterItemsOrder'],
  ]
  // 伪代码: savedConfig[newName] = savedConfig[legacyName]
  for (const [configPath, legacyConfigPath] of config) {
    const haveValue = (v: any) => !isNil(v) // 迁移设置, 只是改名, 不用考虑空数组
    if (haveValue(get(val, configPath))) {
      // already have a value
      continue
    }
    if (!haveValue(get(val, legacyConfigPath))) {
      // no legacy value
      continue
    }
    // fallback to legacy
    set(val, configPath, get(val, legacyConfigPath))
  }
}

/**
 * pick
 */
export function pickSettings(source: ReadonlyDeep<PartialDeep<Settings>>, paths: LeafSettingsPath[]) {
  const pickedSettings: PartialDeep<Settings> = {}
  const pickedPaths = paths.filter((p) => allowedLeafSettingsPaths.includes(p) && !isNil(get(source, p)))
  pickedPaths.forEach((p) => {
    const v = get(source, p)
    set(pickedSettings, p, v)
  })
  return { pickedPaths, pickedSettings }
}
// #endregion

// #region `inner array`

//
// Q: 为什么重新获取
// A: 在多 Tab 访问的情况下, `settings` 上的数据可能不是最新的, 不想丢失 collection 数据
//
// Q: reciveGmValueUpdatesFromOtherTab
// A: 现代脚本管理器可以订阅其他 Tab 更改, 但存在不支持的脚本管理器
//

export type SettingsInnerArrayItem<P extends ListSettingsPath> = Get<Settings, P>[number]

export function useSettingsInnerArray<P extends ListSettingsPath>(path: P) {
  const snap = useSettingsSnapshot()
  return get(snap, path) as SettingsInnerArrayItem<P>[]
}

export async function getNewestValueOfSettingsInnerArray<P extends ListSettingsPath>(path: P) {
  const newest = await loadSettingsFromGmStorage()
  return (get(newest, path) || get(getSettingsSnapshot(), path)) as SettingsInnerArrayItem<P>[]
}

export function setSettingsInnerArray<P extends ListSettingsPath>(path: P, value: SettingsInnerArrayItem<P>[]) {
  set(settings, path, value)
}

export async function updateSettingsInnerArray<P extends ListSettingsPath>(
  path: P,
  { add, remove }: { add?: SettingsInnerArrayItem<P>[]; remove?: SettingsInnerArrayItem<P>[] },
) {
  const arr = await getNewestValueOfSettingsInnerArray(path)
  const s = new Set(arr)
  for (const x of add ?? []) s.add(x)
  for (const x of remove ?? []) s.delete(x)
  setSettingsInnerArray(path, Array.from(s))
}
// #endregion

/**
 * load on init
 */
await loadAndSetup()

/**
 * access_key expire check
 */
if (
  IN_BILIBILI_HOMEPAGE &&
  settings.accessKey &&
  settings.accessKeyExpireAt &&
  Date.now() >= settings.accessKeyExpireAt
) {
  toast('access_key 已过期, 请重新获取 !!!')
}
