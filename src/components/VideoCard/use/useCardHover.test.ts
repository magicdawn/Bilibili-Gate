import { describe, expect, it, vi } from 'vitest'
import { createCardHoverHandler } from './useCardHover'

describe('video card hover', () => {
  function setup() {
    const enter = vi.fn()
    const leave = vi.fn()
    const handle = createCardHoverHandler(enter, leave)
    const send = (type: string, clientY: number, relatedTarget: EventTarget | null = null) =>
      handle({ type, clientY, relatedTarget, view: { innerHeight: 935 } } as MouseEvent)
    return { enter, leave, send }
  }

  it('ignores the last-row re-entry reported by Windows Edge after leaving for the taskbar', () => {
    const { enter, leave, send } = setup()
    send('mouseenter', 800)
    send('mousemove', 934)
    send('mouseleave', 936)
    send('mouseenter', 934)
    send('mousemove', 934)
    expect(enter).toHaveBeenCalledTimes(1)
    expect(leave).toHaveBeenCalledTimes(1)

    send('mousemove', 933)
    send('mousemove', 910)
    expect(enter).toHaveBeenCalledTimes(2)
    expect(enter).toHaveBeenLastCalledWith(expect.objectContaining({ clientY: 933 }))
  })

  it('cancels a pending entry on another leave', () => {
    const { enter, leave, send } = setup()
    send('mouseenter', 934)
    send('mouseleave', 938)
    send('mousemove', 920)
    expect(enter).not.toHaveBeenCalled()
    expect(leave).not.toHaveBeenCalled()
    send('mouseenter', 910)
    expect(enter).toHaveBeenCalledTimes(1)
  })

  it('allows movement between page elements on the last row', () => {
    const { enter, send } = setup()
    send('mouseenter', 934, new EventTarget())
    expect(enter).toHaveBeenCalledTimes(1)
  })
})
