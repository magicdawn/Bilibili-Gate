import { useMemoizedFn } from 'ahooks'
import { Button, Popconfirm } from 'antd'
import { Result } from 'better-result'
import { assert, cloneDeep, countBy, delay, orderBy, shuffle } from 'es-toolkit'
import { proxy, useSnapshot } from 'valtio'
import { APP_NAME } from '$common'
import { useLinkTarget } from '$components/VideoCard/use/useOpenRelated'
import { EApiType } from '$enums'
import { antMessage } from '$modules/antd'
import { getSpaceAccInfo } from '$modules/bilibili/user/space-acc-info'
import { IconForDelete, IconForOpenExternalLink, IconForPlayer } from '$modules/icon'
import { handleRequestError } from '$request'
import { fetchCollectionDetail, unsubscribeFavCollection } from '../collection/api'
import { FavItemsOrder, handleItemsOrder } from '../fav-enum'
import {
  formatBvidUrl,
  formatFavCollectionGateUrl,
  formatFavCollectionSelfSpaceUrl,
  formatFavCollectionUpSpaceUrl,
} from '../fav-url'
import { favStore, updateFavCollectionList } from '../store'
import { IconForCollection } from '../views'
import { FavItemsOrderSwitcher } from '../views/fav-items-order'
import { FAV_PAGE_SIZE } from './_base'
import type { ItemsSeparator } from '$define'
import type { IFavInnerService } from '../index'
import type { FavItemExtend } from '../types'
import type { FavCollectionDetailInfo, FavCollectionDetailMedia } from '../types/collections/collection-detail'

export class FavCollectionService implements IFavInnerService {
  constructor(
    public collectionId: number,
    public addSeparator: boolean,
    public itemsOrder: FavItemsOrder,
  ) {}

  get hasMore() {
    if (this.addSeparator && !this.separatorAdded) return true
    if (!this.loaded) return true
    return !!this.bufferQueue.length
  }

  /**
   * 这是个假分页... 一次返回所有
   */
  loaded = false
  bufferQueue: FavItemExtend[] = []

  private separatorAdded = false
  private get separator(): ItemsSeparator {
    return {
      api: EApiType.Separator,
      uniqId: `${EApiType.Fav}:collection:separator:${this.collectionId}`,
      content: <FavCollectionSeparator service={this} />,
      wrapWithDivider: false,
    }
  }

  // reactive state
  state = proxy({
    firstBvid: undefined as string | undefined,
    info: undefined as FavCollectionDetailInfo | undefined,
  })

  async loadMore(abortSignal: AbortSignal): Promise<(FavItemExtend | ItemsSeparator)[] | undefined> {
    if (!this.hasMore) return

    if (this.addSeparator && !this.separatorAdded) {
      this.separatorAdded = true
      return [this.separator]
    }

    if (!this.loaded) {
      const data = await fetchCollectionDetail(this.collectionId, 1)
      const medias = data?.medias || []
      const info = data?.info

      // pre-process
      await Result.tryPromise(() => this.loadUserAvatarFromSpaceAccInfo(medias, abortSignal))
      let items: FavItemExtend[] = medias.map((x) => {
        return {
          ...x,
          api: EApiType.Fav as const,
          uniqId: `${EApiType.Fav}:collection:${this.collectionId}:${x.bvid}`,
          collection: data.info,
          from: 'fav-collection' as const,
        }
      })

      // sort by PubTimeDesc, then add vol.
      // (Vol only has meaning in a specific order, and PubTimeDesc is the default for fav-collection)
      const shouldAddVol = [FavItemsOrder.PubTimeDesc, FavItemsOrder.PubTimeAsc, FavItemsOrder.Shuffle].includes(
        this.itemsOrder,
      )
      if (shouldAddVol) {
        items = handleItemsOrder(items, FavItemsOrder.PubTimeDesc)
        items.forEach((item, index, arr) => {
          item.vol = arr.length - index
          item.volTooltip = <>按投稿时间 Vol.{item.vol}</>
        })
      }

      // sort in current config order
      items = handleItemsOrder(items, this.itemsOrder)
      this.bufferQueue = items
      this.loaded = true

      // setState
      this.state.firstBvid = items[0]?.bvid
      this.state.info = cloneDeep(info)
      favStore.selectedFavCollectionDetailInfo = cloneDeep(info)
    }

    // just for fun, shuffle every time
    if (this.itemsOrder === FavItemsOrder.Shuffle) {
      this.bufferQueue = shuffle(this.bufferQueue)
    }

    let sliced: FavItemExtend[]
    ;[sliced, this.bufferQueue] = [this.bufferQueue.slice(0, FAV_PAGE_SIZE), this.bufferQueue.slice(FAV_PAGE_SIZE)]
    return sliced
  }

  // 合集返回的数据没有头像, 这里通过 space-acc-info 补全
  private async loadUserAvatarFromSpaceAccInfo(items: FavCollectionDetailMedia[], abortSignal: AbortSignal) {
    if (!items.length) return

    const midsCount = countBy(items, (x) => x.upper.mid)
    const list = Object.entries(midsCount).map(([mid, count]) => ({ mid: Number(mid), count }))
    // 出现次数最多的 mid, 合集: 应该只有一个 mid; 列表: 无能为力
    const topMids = orderBy(list, [(x) => x.count], ['desc'])
      .slice(0, 3)
      .map((x) => x.mid)

    await Promise.all(
      topMids.map(async (mid) => {
        if (abortSignal?.aborted) return

        const info = await getSpaceAccInfo(Number(mid))
        const face = info?.face
        if (face) {
          items
            .filter((x) => x.upper.mid === mid)
            .forEach((x) => {
              x.upper.face ||= face
            })
        }
      }),
    )
  }

  get extraTabbarView() {
    return <FavItemsOrderSwitcher />
  }
}

export function FavCollectionSeparator({ service }: { service: FavCollectionService }) {
  const { firstBvid, info } = useSnapshot(service.state)
  const upMid = info?.upper.mid
  const target = useLinkTarget()
  const handleUnsubscribe = useMemoizedFn(async () => {
    assert(service.collectionId, 'seasonId should not be nil')
    const result = await unsubscribeFavCollection(service.collectionId)
    if (result.isErr()) return handleRequestError(result.error)
    antMessage.success(`已取消订阅合集: ${info?.title}`)
    await delay(0)
    updateFavCollectionList(true)
  })
  return (
    <div className='col-span-full mb-15px mt-5px flex flex-col gap-y-10px'>
      <div className='flex-v-center gap-x-1 text-1.6em'>
        <IconForCollection />
        合集 · {info?.title}
      </div>
      {info?.intro && <div className='text-1em color-$text_1'>{info?.intro}</div>}
      <div className='text-1em'>合集 {info?.media_count} 个视频</div>
      <div className='flex-v-center gap-x-10px'>
        {firstBvid && (
          <Button href={formatBvidUrl(firstBvid)} target={target}>
            <IconForPlayer className='size-16px' />
            播放
          </Button>
        )}
        <Button href={formatFavCollectionGateUrl(service.collectionId)} target={target}>
          <IconForOpenExternalLink className='size-16px' />在 {APP_NAME} 中查看
        </Button>
        <Button href={formatFavCollectionSelfSpaceUrl(service.collectionId)} target={target}>
          <IconForOpenExternalLink className='size-16px' />
          去「我的空间」查看
        </Button>
        {upMid && (
          <Button href={formatFavCollectionUpSpaceUrl(upMid, service.collectionId)} target={target}>
            <IconForOpenExternalLink className='size-16px' />
            去合集发布页
          </Button>
        )}
        {service.collectionId && (
          <Popconfirm title='确定取消订阅?' onConfirm={handleUnsubscribe}>
            <Button>
              <IconForDelete className='size-16px' />
              取消订阅
            </Button>
          </Popconfirm>
        )}
      </div>
    </div>
  )
}
