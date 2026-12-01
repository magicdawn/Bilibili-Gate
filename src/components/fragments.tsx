import { useUnoMerge } from 'unocss-merge/react'

// z-index
export function parseZ(className: `z-${number}`) {
  if (!/^z-\d+$/.test(className)) return undefined
  return parseInt(className.slice(2))
}

export const clsZRecHeader = 'z-1001' // Evolved custom-header z-index:10001; .bili-header__bar z-index:1002;
export const clsZGateFloatEntry = 'z-10004'
export const clsZBaseModal = 'z-10005'
export const clsZAntdPopupBase = 'z-11000'
export const clsZVideoCardLargePreview = 'z-11200'
export const clsZModalFavManager = 'z-11300'
export const clsZModalFavManagerPopupBase = 'z-11400'
export const clsZVideoCardContextMenu = 'z-11500'
export const clsZToast = 'z-90000'

export const antSpinIndicator = (
  <IconSvgSpinnersBarsRotateFade className='text-gate-primary [.ant-spin_.ant-spin-dot&]:size-25px' />
)

export const clsAntdButton = 'flex items-center gap-x-1 [&.ant-btn:not(:disabled):focus-visible]:outline-0'

export function PrimaryBgContentDivider({ className }: { className?: string }) {
  return <hr className={useUnoMerge('my-1 box-border h-1px b-none bg-gate-primary-lv-1', className)} />
}
