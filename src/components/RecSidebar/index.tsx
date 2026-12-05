import { css } from '@emotion/react'
import { ConfigProvider } from 'antd'
import { useUnoMerge } from 'unocss-merge/react'
import { useSnapshot } from 'valtio'
import { EHotSubTab, ETab } from '$enums'
import { hotStore } from '$modules/rec-services/hot'
import { useSidebarVisible } from './sidebar-shared'
import type { CSSProperties, ReactNode } from 'react'

const sidebarViewWrapperCss = css`
  scrollbar-width: thin;
  /* scrollbar-gutter: stable; */

  .ant-menu-item-group-title {
    padding: 4px 8px;
  }
  .ant-menu-item {
    margin-block: 1px;
  }

  /* required for bilibili.com default style impact */
  ul.ant-menu-item-group-list {
    font-size: inherit;
  }
`

function useTabExtraClassName(tab: ETab | undefined): string | undefined {
  const hotSubTab = useSnapshot(hotStore).subtab
  if (tab === ETab.Fav) return 'max-w-300px'
  if (tab === ETab.DynamicFeed) return 'min-w-200px'
  if (tab === ETab.Hot && hotSubTab === EHotSubTab.Rank) return 'min-w-130px'
}

export function RecSidebar({
  className: propClassName,
  style: propStyle,
  sidebarView,
  tab,
}: {
  className?: string
  style?: CSSProperties
  sidebarView: ReactNode
  tab: ETab
}) {
  const visible = useSidebarVisible(tab)

  const usingClassName = useUnoMerge(
    'h-fit max-w-250px w-max flex-none overflow-x-hidden overflow-y-auto b-1px b-gate-border rounded-15px b-solid',
    useTabExtraClassName(tab),
    'dark:bg-[#202020]', // #202020 is value of current value of `var(--ant-menu-item-bg)` on currentBgBase
    propClassName,
  )

  return (
    visible &&
    sidebarView && (
      <div className={usingClassName} css={sidebarViewWrapperCss} style={propStyle}>
        <ConfigProvider
          theme={{
            components: {
              Menu: {
                itemHeight: 30,
              },
            },
          }}
        >
          {sidebarView}
        </ConfigProvider>
      </div>
    )
  )
}
