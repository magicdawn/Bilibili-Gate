/**
 * input 输入中, 用于拦截快捷键处理
 */
export function shouldDisableHotkey() {
  if (isInputElement(document.activeElement)) return true
  return false
}

/**
 * copy from https://github.com/TanStack/hotkeys/blob/%40tanstack/react-hotkeys%401.0.0/packages/hotkeys/src/_event-target.ts
 * not exported
 */
export function isInputElement(element: EventTarget | null): boolean {
  if (!isElement(element)) return false
  switch (element.localName) {
    case 'input': {
      const input = element as HTMLInputElement
      return !INPUT_KEYS[input.type] && !input.readOnly
    }
    case 'textarea':
      return !(element as HTMLTextAreaElement).readOnly
    case 'select':
      return true
  }
  const role = getRole(element)
  return (
    role === 'textbox' ||
    role === 'searchbox' ||
    // Includes "plaintext-only" and contenteditable inherited from an ancestor
    (element as HTMLElement).isContentEditable
  )
}

// Nodes and windows can come from another frame (a same-origin iframe or a
// popup window), whose DOM classes differ from this window's. These helpers
// check `nodeType`, `localName`, and properties instead of using `instanceof`,
// which is false for every object from another frame.
function isElement(node: unknown): node is Element {
  return (node as Node | null)?.nodeType === 1 // Node.ELEMENT_NODE
}

const SPACE_KEYS = ['Space']
const ACTIVATION_KEYS = ['Enter', 'Space']
const RADIO_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']
const NAVIGATION_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown']

/**
 * Input types that aren't text fields, with the keys each one keeps. Browsers
 * report unknown types as `'text'`.
 */
const INPUT_KEYS: Record<string, ReadonlyArray<string> | undefined> = {
  button: ACTIVATION_KEYS,
  submit: ACTIVATION_KEYS,
  reset: ACTIVATION_KEYS,
  image: ACTIVATION_KEYS,
  color: ACTIVATION_KEYS,
  file: ACTIVATION_KEYS,
  checkbox: SPACE_KEYS,
  radio: RADIO_KEYS,
  range: NAVIGATION_KEYS,
}

function getRole(element: Element): string | undefined {
  return element.getAttribute('role')?.trim().split(/\s+/, 1)[0]
}
