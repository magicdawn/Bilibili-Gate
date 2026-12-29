import { closestCenter, DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useMemoizedFn, useMount } from 'ahooks'
import { Checkbox, Collapse, Empty } from 'antd'
import clsx from 'clsx'
import { useMemo, useState, type CSSProperties } from 'react'
import { useSnapshot } from 'valtio'
import { HelpInfo } from '$components/_base/HelpInfo'
import { CheckboxSettingItem, SwitchSettingItem } from '$components/ModalSettings/setting-item'
import { useSortedTabKeys } from '$components/RecHeader/tab'
import { TabConfig, TabIcon } from '$components/RecHeader/tab-config'
import { CONFIGURABLE_TAB_KEYS } from '$components/RecHeader/tab-enum'
import { ETab } from '$enums'
import { antMessage } from '$modules/antd'
import { AntdTooltip } from '$modules/antd/custom'
import { getUserNickname } from '$modules/bilibili/user/nickname'
import { appRecAnonymousFetchEl, appRecShowContentFromOtherTabEl } from '$modules/rec-services/app'
import {
  formatFollowGroupUrl,
  formatSpaceUrl,
  IconForGroup,
  IconForUp,
} from '$modules/rec-services/dynamic-feed/shared'
import {
  DF_SELECTED_KEY_PREFIX_GROUP,
  DF_SELECTED_KEY_PREFIX_UP,
  dfStore,
} from '$modules/rec-services/dynamic-feed/store'
import { FollowGroupMechanismNote } from '$modules/rec-services/dynamic-feed/views/popover-related'
import { pcRecAnonymousFetchEl } from '$modules/rec-services/pc'
import { WatchlaterContinuePlaySettings } from '$modules/rec-services/watchlater/views'
import { settings, updateSettings, updateSettingsInnerArray, useSettingsSnapshot } from '$modules/settings'
import { TagItemDisplay } from '../EditableListSettingItem'
import { explainForFlag } from '../index.shared'
import { SettingsGroup, sharedClassNames } from './shared'
import type { FollowGroup } from '$modules/bilibili/me/follow-group/types/groups'
import type { UpMidType } from '$modules/bilibili/user/types'

export function TabPaneRecTabsConfig() {
  const { dynamicFeed } = useSettingsSnapshot()
  const sortedTabKeys = useSortedTabKeys()

  const getCssOrderStyle = (tab: ETab): CSSProperties => {
    return { order: sortedTabKeys.indexOf(tab) + 1 }
  }

  return (
    <div className={sharedClassNames.tabPane}>
      <div className='grid grid-cols-[250px_1fr] gap-x-50px'>
        <SettingsGroup
          title={
            <>
              Tab 设置
              <HelpInfo className='ml-5px'>勾选显示, 拖动排序</HelpInfo>
            </>
          }
          resetSettingPaths={['hidingTabKeys', 'customTabKeysOrder']}
        >
          <VideoSourceTabOrder />
        </SettingsGroup>

        <SettingsGroup
          title='更多设置'
          contentClassName='gap-y-10px'
          resetSettingPaths={[
            'watchlater.enableTabbarQuickSwitch',
            'watchlater.addSeparator',
            'watchlater.continuePlay',
            'watchlater.continuePlayDirection',
            'watchlater.redirect',
            'fav.addSeparator',
            'dynamicFeed.followGroup.enabled',
            'dynamicFeed.showLive',
            'dynamicFeed.videoOnly',
            'dynamicFeed.whenViewAll.enableHideSomeContents',
            'appRecommend.enableTabbarQuickSwitch',
            'appRecommend.addOtherTabContents',
            'appRecommend.anonymousFetch',
            'pcRecommend.enableTabbarQuickSwitch',
            'pcRecommend.anonymousFetch',
            'history.tabbarViewSmallControlSize',
            'history.confirmBeforeDelete',
          ]}
        >
          {/* watchlater */}
          <div style={getCssOrderStyle(ETab.Watchlater)}>
            <div className='flex items-center text-size-1.3em'>
              <TabIcon tabKey={ETab.Watchlater} className='mr-5px mt--1px' />
              稍后再看
              <SwitchSettingItem
                className='ml-30px'
                configPath='watchlater.enableTabbarQuickSwitch'
                tooltip={<>在 Tab 栏中显示相关设置以快速切换</>}
              />
            </div>
            <div className={sharedClassNames.settingsLine}>
              <CheckboxSettingItem
                configPath='watchlater.addSeparator'
                label='添加分割线'
                tooltip='添加「近期」「更早」分割线'
              />
              <WatchlaterContinuePlaySettings />
            </div>
          </div>

          {/* fav */}
          <div style={getCssOrderStyle(ETab.Fav)}>
            <div className='flex items-center text-size-1.3em'>
              <TabIcon tabKey={ETab.Fav} className='mr-5px mt--2px' />
              收藏
            </div>
            <div className={sharedClassNames.settingsLine}>
              <CheckboxSettingItem
                configPath='fav.addSeparator'
                label='添加分割线'
                tooltip='顺序显示时, 按收藏夹添加分割线'
              />

              <CheckboxSettingItem
                configPath='fav.sidebar.autoReveal'
                label='侧边栏: 自动滚动选中项'
                tooltip={
                  <>
                    自动滚动侧边栏选中项到可视区域 <br />
                    副作用: 切回收藏 Tab 时视频区可能不是在最顶部
                  </>
                }
              />
            </div>
          </div>

          {/* dynamic-feed */}
          <div style={getCssOrderStyle(ETab.DynamicFeed)}>
            <div className='flex items-center text-size-1.3em'>
              <TabIcon tabKey={ETab.DynamicFeed} className='mr-5px mt--2px' />
              动态
            </div>
            <div className={sharedClassNames.settingsLine}>
              <CheckboxSettingItem
                configPath='dynamicFeed.followGroup.enabled'
                label='启用分组筛选'
                tooltip={
                  <>
                    动态 Tab 启用分组筛选 <br />
                    <FollowGroupMechanismNote />
                  </>
                }
              />
              <CheckboxSettingItem
                configPath='dynamicFeed.showLive'
                label='在动态中显示直播'
                tooltip={
                  <>
                    动态里显示正在直播的 UP
                    <br />
                    P.S 仅在选择「全部」时展示
                  </>
                }
              />
              <CheckboxSettingItem
                configPath='dynamicFeed.showSelf'
                label='展示「我的动态」'
                tooltip='在「全部」下方展示「我的动态」入口'
              />
              <CheckboxSettingItem
                configPath='dynamicFeed.videoOnly'
                label='只显示视频'
                tooltip={explainForFlag(
                  '只获取视频动态: 投稿视频 / 动态视频',
                  '获取全部动态: 包含视频 / 图片 / 文章等',
                )}
              />
              <CheckboxSettingItem
                configPath='dynamicFeed.whenViewAll.enableHideSomeContents'
                label='「全部」动态过滤'
                tooltip={
                  <>
                    查看「全部」动态时 <br />
                    {explainForFlag('将添加右键菜单, 点击可添加到「全部」动态的过滤列表', '关闭此功能')}
                  </>
                }
              />
              {dynamicFeed.whenViewAll.enableHideSomeContents && (
                <Collapse
                  size='small'
                  className='w-full'
                  items={[
                    {
                      key: '1',
                      label: '在「全部」动态中隐藏 UP/分组 的动态',
                      children: <DynamicFeedWhenViewAllHideIdsPanel />,
                    },
                  ]}
                />
              )}
            </div>
          </div>

          {/* app-recommend */}
          <div style={getCssOrderStyle(ETab.AppRecommend)}>
            <div className='flex items-center text-size-1.3em'>
              <TabIcon tabKey={ETab.AppRecommend} className='mr-5px' />
              App 推荐
              <SwitchSettingItem
                className='ml-30px'
                configPath='appRecommend.enableTabbarQuickSwitch'
                tooltip={<>在 Tab 栏中显示相关设置以快速切换</>}
              />
            </div>
            <div className={sharedClassNames.settingsLine}>
              {appRecShowContentFromOtherTabEl()}
              {appRecAnonymousFetchEl()}
            </div>
          </div>

          {/* pc-recommend */}
          <div style={getCssOrderStyle(ETab.PcRecommend)}>
            <div className='flex items-center text-size-1.3em'>
              <TabIcon tabKey={ETab.PcRecommend} className='mr-5px' />
              PC 推荐
              <SwitchSettingItem
                className='ml-30px'
                configPath='pcRecommend.enableTabbarQuickSwitch'
                tooltip={<>在 Tab 栏中显示相关设置以快速切换</>}
              />
            </div>
            <div className={sharedClassNames.settingsLine}>{pcRecAnonymousFetchEl()}</div>
          </div>

          {/* history */}
          <div style={getCssOrderStyle(ETab.History)}>
            <div className='flex items-center text-size-1.3em'>
              <TabIcon tabKey={ETab.History} className='mr-5px' />
              历史
            </div>
            <div className={sharedClassNames.settingsLine}>
              <CheckboxSettingItem
                configPath={'history.tabbarViewSmallControlSize'}
                label='筛选组件使用小尺寸'
                tooltip={
                  <>
                    Tab 栏中历史记录筛选组件
                    {explainForFlag('使用小尺寸', '使用正常尺寸')}
                  </>
                }
              />
              <CheckboxSettingItem
                configPath={'history.confirmBeforeDelete'}
                label='移除时需要确认'
                tooltip={
                  <>
                    只影响单个移除, 批量移除时总是需要确认 <br />
                    历史记录移除后无法找回: <br />
                    {explainForFlag('删除前需要确认', '直接删除!')}
                  </>
                }
              />
            </div>
          </div>
        </SettingsGroup>
      </div>
    </div>
  )
}

function useCurrentShowingTabKeys(): ETab[] {
  const { hidingTabKeys } = useSettingsSnapshot()
  return useMemo(() => CONFIGURABLE_TAB_KEYS.filter((key) => !hidingTabKeys.includes(key)), [hidingTabKeys])
}

function VideoSourceTabOrder({ className, style }: { className?: string; style?: CSSProperties }) {
  const currentShowingTabKeys = useCurrentShowingTabKeys()
  const sortedTabKeys = useSortedTabKeys({ sync: true })
  const sensors = useSensors(useSensor(PointerSensor))

  const handleDragEnd = useMemoizedFn((e: DragEndEvent) => {
    const { over, active } = e
    if (!over?.id || over.id === active.id) return

    const oldIndex = sortedTabKeys.indexOf(active.id.toString())
    const newIndex = sortedTabKeys.indexOf(over.id.toString())
    // console.log('re-order:', oldIndex, newIndex)
    const newList = arrayMove(sortedTabKeys, oldIndex, newIndex)
    settings.customTabKeysOrder = newList
  })

  return (
    <div {...{ className, style }}>
      <Checkbox.Group
        className='block line-height-[unset]'
        value={currentShowingTabKeys}
        onChange={(newVal) => {
          if (!newVal.length) {
            return antMessage.error('至少选择一项!')
          }
          updateSettings({
            hidingTabKeys: CONFIGURABLE_TAB_KEYS.filter((k) => !newVal.includes(k)),
          })
        }}
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        >
          <SortableContext items={sortedTabKeys} strategy={verticalListSortingStrategy}>
            {sortedTabKeys.map((key) => (
              <VideoSourceTabSortableItem key={key} id={key} />
            ))}
          </SortableContext>
        </DndContext>
      </Checkbox.Group>
    </div>
  )
}

function VideoSourceTabSortableItem({ id }: { id: ETab }) {
  const { label, desc } = TabConfig[id]
  const { attributes, listeners, setNodeRef, transform, transition, setActivatorNodeRef } = useSortable({ id })
  const style = { transform: CSS.Transform.toString(transform), transition }

  return (
    <div
      key={id}
      ref={setNodeRef}
      style={style}
      className='mt-8px h-35px flex items-center justify-between b-1px b-gate-bg-lv-2 rounded-6px b-solid pl-10px pr-6px'
    >
      <Checkbox
        value={id}
        className='inline-flex items-center [&_.ant-checkbox-label]:(inline-flex select-none items-center)'
      >
        <TabIcon tabKey={id} className='mr-5px' />
        <AntdTooltip align={{ offset: [0, -6] }} title={desc}>
          {label}
        </AntdTooltip>
      </Checkbox>

      <div
        {...listeners}
        {...attributes}
        ref={setActivatorNodeRef}
        className='cursor-grab rounded-5px px-5px py-3px text-size-0 hover:bg-gate-bg-lv-3'
      >
        <IconParkOutlineDrag className='size-18px' />
      </div>
    </div>
  )
}

function DynamicFeedWhenViewAllHideIdsPanel() {
  const { hideIds } = useSnapshot(settings.dynamicFeed.whenViewAll)

  const onDelete = useMemoizedFn(async (tag: string) => {
    await updateSettingsInnerArray('dynamicFeed.whenViewAll.hideIds', { remove: [tag] })
  })

  const { groups } = useSnapshot(dfStore)
  useMount(() => {
    dfStore.updateGroups()
  })

  const empty = !hideIds.length
  if (empty) {
    return (
      <div className='flex items-center justify-center'>
        <Empty />
      </div>
    )
  }

  return (
    <div className='max-h-250px flex flex-wrap gap-10px overflow-y-auto'>
      {hideIds.map((tag) => {
        return (
          <TagItemDisplay
            key={tag}
            tag={tag}
            onDelete={onDelete}
            renderTag={(t) => <DynamicFeedWhenViewAllHideIdTag tag={t} followGroups={groups} />}
          />
        )
      })}
    </div>
  )
}

function DynamicFeedWhenViewAllHideIdTag({ tag, followGroups }: { tag: string; followGroups?: FollowGroup[] }) {
  let mid: UpMidType | undefined
  let followGroupId: string | undefined
  let invalid = false
  if (tag.startsWith(DF_SELECTED_KEY_PREFIX_UP)) {
    mid = Number(tag.slice(DF_SELECTED_KEY_PREFIX_UP.length))
  } else if (tag.startsWith(DF_SELECTED_KEY_PREFIX_GROUP)) {
    followGroupId = tag.slice(DF_SELECTED_KEY_PREFIX_GROUP.length)
  } else {
    invalid = true
  }

  // mid -> nickname
  const [upNickname, setUpNickname] = useState<string | undefined>(undefined)
  useMount(async () => {
    if (!mid) return
    const nickname = await getUserNickname(mid)
    if (nickname) setUpNickname(nickname)
  })

  // followGroupId -> name
  const [followGroupName, setFollowGroupName] = useState<string | undefined>(undefined)
  useMount(() => {
    if (!followGroupId) return
    const groupName = followGroups?.find((g) => g.tagid.toString() === followGroupId)?.name
    if (groupName) setFollowGroupName(groupName)
  })

  const label = useMemo(
    () => (mid ? upNickname || mid : followGroupId ? followGroupName || followGroupId : '无效数据'),
    [mid, upNickname, followGroupId, followGroupName],
  )

  const tooltip = useMemo(
    () => (mid ? `mid: ${mid}` : followGroupId ? `分组: ${followGroupId}` : `Tag: ${tag}`),
    [mid, followGroupId, tag],
  )

  const icon = useMemo(
    () =>
      mid ? (
        <IconForUp className='mr-2px size-12px' />
      ) : followGroupId ? (
        <IconForGroup className='mr-2px size-16px' />
      ) : undefined,
    [mid, followGroupId],
  )

  const href = useMemo(
    () => (mid ? formatSpaceUrl(mid) : followGroupId ? formatFollowGroupUrl(followGroupId) : undefined),
    [mid, followGroupId],
  )

  return (
    <>
      <AntdTooltip title={tooltip}>
        <span className={clsx('inline-flex items-center', mid ? 'cursor-pointer' : 'cursor-text')}>
          {icon}
          {href ? (
            <a href={href} target='_blank'>
              {label}
            </a>
          ) : (
            label
          )}
        </span>
      </AntdTooltip>
    </>
  )
}
