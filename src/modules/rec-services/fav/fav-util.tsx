/**
 * attr helpers
 * @see https://socialsisteryi.github.io/bilibili-API-collect/docs/fav/info.html
 */

import { useMemo, type ComponentProps } from 'react'

// attr属性位二进制值表：
// 位	           内容	              备注
// 倒数第二位    是否为默认收藏夹	  0：默认收藏夹, 1：其他收藏夹
// 最后一位	     私有收藏夹	        0：公开        1：私有
// 其他有待补充...

export function isFavFolderDefault(attr: number) {
  return attr.toString(2).at(-2) === '0'
}

export function isFavFolderPrivate(attr: number) {
  return attr.toString(2).at(-1) === '1'
}

export function decodeFavFolderAttr(attr: number) {
  const isDefault = isFavFolderDefault(attr)
  const isPrivate = isFavFolderPrivate(attr)
  return {
    isDefault,
    isPrivate,
    IconComponent: isPrivate ? IconForPrivateFolder : IconForPublicFolder,
    folderTypeText: isPrivate ? TEXT_PRIVATE_FOLDER : TEXT_PUBLIC_FOLDER,
  }
}

export const TEXT_PRIVATE_FOLDER = '私密收藏夹' as const
export const TEXT_PUBLIC_FOLDER = '公开收藏夹' as const

export const IconForPrivateFolder = IconLucideFolderLock
export const IconForPublicFolder = IconLucideFolder

export function FavFolderIcon({ attr, ...svgProps }: { attr: number } & Omit<ComponentProps<'svg'>, 'title'>) {
  const { IconComponent, folderTypeText } = useMemo(() => decodeFavFolderAttr(attr), [attr])
  return <IconComponent title={folderTypeText} {...svgProps} />
}
