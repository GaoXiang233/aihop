type Site = {
  id: string
  name: string
  url: string
}

const storageKey = "aihop_sites"

const defaultSites: Site[] = [
  {
    id: "deepseek",
    name: "Deepseek",
    url: "https://chat.deepseek.com"
  },
  {
    id: "doubao",
    name: "豆包",
    url: "https://doubao.com/chat"
  },
  {
    id: "qwen",
    name: "千问",
    url: "https://qianwen.com/chat"
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    url: "https://chatgpt.com"
  },
  {
    id: "grok",
    name: "Grok",
    url: "https://grok.com"
  },
  {
    id: "gemini",
    name: "Gemini",
    url: "https://gemini.google.com/app"
  }
]

function getChrome() {
  return (globalThis as any).chrome as any
}

async function getSites(): Promise<Site[]> {
  const c = getChrome()
  if (!c?.storage?.local) {
    return [...defaultSites]
  }
  try {
    const result = await c.storage.local.get(storageKey)
    const stored = (result?.[storageKey] || []) as Site[]
    if (stored.length) {
      return stored
    }
    await c.storage.local.set({ [storageKey]: defaultSites })
    return [...defaultSites]
  } catch {
    return [...defaultSites]
  }
}

function buildQueryUrl(url: string, queryText?: string) {
  const q = queryText?.trim()
  if (!q) {
    return url
  }
  const encoded = encodeURIComponent(q)
  if (url.includes("?")) {
    return `${url}&q=${encoded}`
  }
  return `${url}?q=${encoded}`
}

async function openSiteUrl(url: string, queryText?: string) {
  const c = getChrome()
  if (!c?.tabs?.query || !c?.tabs?.update || !c?.tabs?.create) {
    return
  }
  try {
    const fullUrl = buildQueryUrl(url, queryText)
    const urlOrigin = new URL(url).origin
    const tabs = await c.tabs.query({})
    const existing = tabs.find((t: any) => {
      if (!t.url) return false
      try {
        return new URL(t.url).origin === urlOrigin
      } catch {
        return false
      }
    })
    if (existing?.id) {
      await c.tabs.update(existing.id, { active: true, url: fullUrl })
      if (existing.windowId !== undefined && c.windows?.update) {
        await c.windows.update(existing.windowId, { focused: true })
      }
    } else {
      await c.tabs.create({ url: fullUrl })
    }
  } catch {}
}

let rebuilding = false

async function safeRebuildContextMenus() {
  if (rebuilding) {
    return
  }
  rebuilding = true
  try {
    await rebuildContextMenus()
  } finally {
    rebuilding = false
  }
}

async function rebuildContextMenus() {
  const c = getChrome()
  if (!c?.contextMenus) {
    return
  }
  await new Promise<void>((resolve) => {
    c.contextMenus.removeAll(() => resolve())
  })
  const sites = await getSites()
  c.contextMenus.create({
    id: "aihop_root",
    title: "Aihop · AI 导航",
    contexts: ["page", "link", "action"]
  })
  c.contextMenus.create({
    id: "aihop_ask_root",
    title: "Aihop · AI 对话",
    contexts: ["selection"]
  })
  for (const site of sites) {
    c.contextMenus.create({
      id: `aihop_site_${site.id}_general`,
      parentId: "aihop_root",
      title: site.name,
      contexts: ["page", "link", "action"]
    })
    c.contextMenus.create({
      id: `aihop_site_${site.id}_ask`,
      parentId: "aihop_ask_root",
      title: site.name,
      contexts: ["selection"]
    })
  }
}

function setupListeners() {
  const c = getChrome()
  if (!c) {
    return
  }
  if (c.runtime?.onInstalled) {
    c.runtime.onInstalled.addListener(() => {
      safeRebuildContextMenus()
    })
  }
  if (c.runtime?.onStartup) {
    c.runtime.onStartup.addListener(() => {
      safeRebuildContextMenus()
    })
  }
  if (c.storage?.onChanged) {
    c.storage.onChanged.addListener((changes: any, areaName: string) => {
      if (areaName === "local" && changes[storageKey]) {
        safeRebuildContextMenus()
      }
    })
  }
  if (c.contextMenus?.onClicked) {
    c.contextMenus.onClicked.addListener(async (info: any) => {
      const id = info.menuItemId
      if (typeof id !== "string") {
        return
      }
      if (!id.startsWith("aihop_site_")) {
        return
      }
      const raw = id.slice("aihop_site_".length)
      let siteId = raw
      let withSelection = false
      if (raw.endsWith("_ask")) {
        siteId = raw.slice(0, -4)
        withSelection = true
      } else if (raw.endsWith("_general")) {
        siteId = raw.slice(0, -8)
      }
      const sites = await getSites()
      const site = sites.find((s) => s.id === siteId)
      if (!site) {
        return
      }
      const selection = withSelection ? info.selectionText : undefined
      await openSiteUrl(site.url, selection)
    })
  }
}

setupListeners()
safeRebuildContextMenus()
