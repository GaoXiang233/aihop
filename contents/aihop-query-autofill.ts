import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: [
    "*://*/*"
  ],
  run_at: "document_idle"
}

type Site = {
  id: string
  name: string
  url: string
}

const storageKey = "aihop_sites"

function getQueryText() {
  try {
    const url = new URL(window.location.href)
    const value = url.searchParams.get("q")
    if (!value) {
      return ""
    }
    return value.trim()
  } catch {
    return ""
  }
}

function isElementEmpty(el: HTMLElement) {
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
    return !el.value
  }
  return !el.textContent
}

function fillElement(el: HTMLElement, text: string) {
  if (!isElementEmpty(el)) {
    return true
  }
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
    el.value = text
  } else {
    el.textContent = text
  }
  el.dispatchEvent(
    new Event("input", {
      bubbles: true
    })
  )
  el.dispatchEvent(
    new Event("change", {
      bubbles: true
    })
  )
  return true
}

function findChatInput() {
  const selectors = [
    '[role="textbox"]',
    '[contenteditable="true"]',
    'textarea',
    'input[type="text"]',
    'input[type="search"]'
  ]

  for (const selector of selectors) {
    const el = document.querySelector(selector) as HTMLElement | null
    if (el) {
      return el
    }
  }
  return null
}

function tryFill(text: string) {
  if (!text) {
    return true
  }
  const el = findChatInput()
  if (!el) {
    return false
  }
  if (!isElementEmpty(el)) {
    return true
  }
  return fillElement(el, text)
}

function getChrome() {
  return (globalThis as any).chrome as any
}

async function isCurrentSiteAllowed() {
  try {
    const c = getChrome()
    const result = await c.storage.local.get(storageKey)
    let sites = (result[storageKey] || []) as Site[]

    const currentOrigin = new URL(window.location.href).origin
    return sites.some((site) => {
      try {
        return new URL(site.url).origin === currentOrigin
      } catch {
        return false
      }
    })
  } catch (e) {
    return false
  }
}

async function main() {
  const allowed = await isCurrentSiteAllowed()
  if (!allowed) {
    return
  }

  const text = getQueryText()
  if (!text) {
    return
  }
  if (tryFill(text)) {
    return
  }
  const observer = new MutationObserver(() => {
    if (tryFill(text)) {
      observer.disconnect()
    }
  })
  observer.observe(document.documentElement || document.body, {
    childList: true,
    subtree: true
  })
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", () => {
    main()
  })
} else {
  main()
}

