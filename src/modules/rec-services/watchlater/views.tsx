import { useUpdateEffect } from 'ahooks'
import { Button, Input, Tag } from 'antd'
import { delay } from 'es-toolkit'
import { useSnapshot } from 'valtio'
import { HelpInfo } from '$components/_base/HelpInfo'
import { SwitchSettingItem } from '$components/ModalSettings/setting-item'
import { useOnRefresh, useRecSelfContext } from '$components/Recommends/rec.shared'
import { AntdTooltip } from '$modules/antd/custom'
import { IconForDelete, IconForHelp, IconForShuffle, IconForTimeAsc, IconForTimeDesc } from '$modules/icon'
import { useMultiSelecting } from '$modules/multi-select/store'
import { settings, useSettingsSnapshot } from '$modules/settings'
import toast from '$utility/toast'
import { usePopupContainer } from '../_base'
import { BtnBatchAddFav } from '../_shared/batch-toolbar-actions'
import { CopyBvidButtonsTabbarView } from '../_shared/copy-bvid-buttons'
import { GeneralContinuePlaySwitch } from '../_shared/general-continue-play-switch'
import { GenericOrderSwitcher } from '../_shared/generic-order-switcher'
import { recentGateDescription, removeMultiSelectedWatchlaterItems } from './helper'
import { watchlaterStore } from './store'
import { WatchlaterItemsOrder } from './watchlater-enum'
import type { ComponentRef, ReactNode } from 'react'
import type { WatchlaterRecService } from './index'

export function WatchlaterTabbarView({ service }: { service: WatchlaterRecService }) {
  const { addSeparator, itemsOrder, enableTabbarQuickSwitch } = useSettingsSnapshot().watchlater
  const onRefresh = useOnRefresh()
  const { searchText } = useSnapshot(watchlaterStore, { sync: true })
  const multiSelecting = useMultiSelecting()
  const { recSharedEmitter } = useRecSelfContext()

  // 修改 watchlater 相关设置, 即时生效
  useUpdateEffect(() => {
    void (async () => {
      await delay(100)
      onRefresh()
    })()
  }, [addSeparator, itemsOrder])

  const { total } = useSnapshot(service.state)
  const title = searchText ? `共 ${total} 条搜索结果` : `共 ${total} 个视频`
  const totalTag = typeof total === 'number' && (
    <Tag
      color='success'
      style={{
        marginRight: 0,
        marginTop: 1,
        cursor: 'pointer',
      }}
      title={title}
      onClick={() => {
        toast(`稍后再看: ${title}`)
      }}
    >
      {total}
    </Tag>
  )

  return (
    <div className='flex items-center gap-x-12px'>
      <WatchlaterOrderSwitcher />

      <Input.Search
        allowClear
        placeholder='搜索稍后再看'
        style={{ width: 180 }}
        value={searchText}
        onChange={(e) => (watchlaterStore.searchText = e.target.value)}
        onSearch={(val) => {
          watchlaterStore.searchText = val
          onRefresh()
        }}
      />

      {totalTag}

      <WatchlaterRedirectSettings />

      {itemsOrder !== WatchlaterItemsOrder.Shuffle && enableTabbarQuickSwitch && <WatchlaterContinuePlaySettings />}

      {multiSelecting && (
        <AntdTooltip title='移除稍后再看 (多选)'>
          <Button
            className='icon-only-round-button'
            onClick={() => removeMultiSelectedWatchlaterItems(recSharedEmitter)}
          >
            <IconForDelete />
          </Button>
        </AntdTooltip>
      )}

      <BtnBatchAddFav />

      <CopyBvidButtonsTabbarView />
    </div>
  )
}

const WatchlaterItemsOrderConfig: Record<
  WatchlaterItemsOrder,
  { icon?: ReactNode; label?: ReactNode; helpInfo?: ReactNode }
> = {
  [WatchlaterItemsOrder.AddTimeDesc]: {
    icon: <IconForTimeDesc />,
    label: '最近添加',
    helpInfo: '按添加时间倒序',
  },
  [WatchlaterItemsOrder.AddTimeAsc]: {
    icon: <IconForTimeAsc />,
    label: '最早添加',
    helpInfo: '按添加时间增序',
  },
  [WatchlaterItemsOrder.Shuffle]: {
    icon: <IconForShuffle />,
    label: '随机顺序',
    helpInfo: `随机但不包括近期添加的稍后再看, 近期指: ${recentGateDescription}`,
  },
}

const list = Object.values(WatchlaterItemsOrder)

const extraHelpInfo = (
  <div className='grid grid-cols-[repeat(2,max-content)] gap-x-1 gap-y-0 line-height-normal'>
    {list.map((x) => {
      const { icon, label, helpInfo } = WatchlaterItemsOrderConfig[x]
      return (
        <>
          <div className='flex-center gap-x-1'>
            {icon}
            {label}:&nbsp;
          </div>
          <div>{helpInfo}</div>
        </>
      )
    })}
  </div>
)

function WatchlaterOrderSwitcher() {
  const onRefresh = useOnRefresh()
  const { ref, getPopupContainer } = usePopupContainer<ComponentRef<'span'>>()
  const { itemsOrder } = useSettingsSnapshot().watchlater
  const { searchText } = useSnapshot(watchlaterStore)
  const disabled = !!searchText

  return (
    <GenericOrderSwitcher<WatchlaterItemsOrder>
      disabled={disabled}
      value={disabled ? WatchlaterItemsOrder.AddTimeDesc : itemsOrder}
      onChange={(next) => {
        settings.watchlater.itemsOrder = next
        onRefresh()
      }}
      list={list}
      listDisplayConfig={WatchlaterItemsOrderConfig}
      $ref={ref}
      dropdownProps={{ getPopupContainer }}
      extraHelpInfo={extraHelpInfo}
    />
  )
}

export function WatchlaterContinuePlaySettings() {
  const { continuePlayDirection, redirect } = useSnapshot(settings.watchlater)
  return (
    <GeneralContinuePlaySwitch
      enabledConfigPath={'watchlater.continuePlay'}
      direction={continuePlayDirection}
      onDirectionChange={(val) => (settings.watchlater.continuePlayDirection = val)}
      autoPlaylistName='稍后再看'
      disabled={redirect}
    />
  )
}

function WatchlaterRedirectSettings() {
  return (
    <div className='inline-flex-center gap-x-1'>
      <SwitchSettingItem configPath='watchlater.redirect' size='small' />
      <span>重定向</span>
      <HelpInfo IconComponent={IconForHelp}>
        <>
          开启后, 在稍后再看中点开视频将直接进入普通视频页
          <br />
          /list/watchlater?bvid=BV... → /video/BV.../
          <br />
          B 站原生稍后再看页链接也会自动重定向
          <br />
          开启后「连续播放」不生效
        </>
      </HelpInfo>
    </div>
  )
}
