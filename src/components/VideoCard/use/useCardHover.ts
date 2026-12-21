import { useEventListener, useMemoizedFn } from 'ahooks'
import { useMemo, type RefObject } from 'react'

type Handler = (event: MouseEvent) => void

function atViewportBottom(event: MouseEvent) {
  return event.clientY >= (event.view ?? window).innerHeight - 1
}

export function createCardHoverHandler(enter: Handler, leave: Handler) {
  let pending = false
  return (event: MouseEvent) => {
    // Windows Edge 移入任务栏后可能又从窗口外进入视口最后一行。
    // 等鼠标真正向内移动再触发，避免误启动预览。
    if (event.type === 'mouseenter') {
      pending = event.relatedTarget === null && atViewportBottom(event)
      if (!pending) enter(event)
      return
    }
    if (event.type === 'mouseleave') {
      if (!pending) leave(event)
      pending = false
      return
    }
    if (pending && event.type === 'mousemove' && !atViewportBottom(event)) {
      pending = false
      enter(event)
    }
  }
}

const events = ['mouseenter', 'mousemove', 'mouseleave']

export function useCardHover(target: RefObject<HTMLElement | null>, onEnter: Handler, onLeave: Handler) {
  const enter = useMemoizedFn(onEnter)
  const leave = useMemoizedFn(onLeave)
  const handle = useMemo(() => createCardHoverHandler(enter, leave), [enter, leave])
  useEventListener(events, handle, { target })
}
