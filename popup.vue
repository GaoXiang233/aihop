<script setup lang="ts">
import { onMounted, reactive, ref } from "vue"

type Site = {
  id: string
  name: string
  url: string
}

const storageKey = "aihop_sites"

const sites = ref<Site[]>([])
const form = reactive({
  name: "",
  url: ""
})
const error = ref("")

function getChrome() {
  return (globalThis as any).chrome as any
}

async function loadSites() {
  const c = getChrome()
  const result = await c.storage.local.get(storageKey)
  const stored = (result?.[storageKey] || []) as Site[]
  sites.value = stored
}

async function saveSites() {
  const c = getChrome()
  await c.storage.local.set({ [storageKey]: [...sites.value] })
}

function normalizeUrl(value: string) {
  const trimmed = value.trim()
  if (!trimmed) {
    return ""
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  return `https://${trimmed}`
}

async function addSite() {
  error.value = ""
  const name = form.name.trim()
  const url = normalizeUrl(form.url)

  if (!name || !url) {
    error.value = "请填写站点名称和 URL"
    return
  }

  const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
  sites.value = [
    ...sites.value,
    {
      id,
      name,
      url
    }
  ]
  await saveSites()
  form.name = ""
  form.url = ""
}

async function removeSite(id: string) {
  sites.value = sites.value.filter((s) => s.id !== id)
  await saveSites()
}

async function openSite(site: Site) {
  const c = getChrome()
  const url = site.url

  if (!c?.tabs?.query || !c?.tabs?.update || !c?.tabs?.create) {
    window.open(url, "_blank")
    return
  }

  try {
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
      await c.tabs.update(existing.id, { active: true, url })
      if (existing.windowId !== undefined && c.windows?.update) {
        await c.windows.update(existing.windowId, { focused: true })
      }
    } else {
      await c.tabs.create({ url })
    }
  } catch {
    window.open(url, "_blank")
  }
}

onMounted(() => {
  loadSites()
})
</script>

<template>
  <div class="popup">
    <div class="site-list">
      <button
        v-for="site in sites"
        :key="site.id"
        class="site-item"
        @click="openSite(site)"
      >
        <span class="site-name">{{ site.name }}</span>
        <span class="site-url">{{ site.url }}</span>
        <button class="delete-btn" @click.stop="removeSite(site.id)">✕</button>
      </button>
      <p v-if="!sites.length" class="empty">暂无站点，请在下方添加</p>
    </div>

    <form class="form" @submit.prevent="addSite">
      <h3 class="form-title">添加自定义站点</h3>
      <input v-model="form.name" placeholder="站点名称，例如：DeepSeek" />
      <input v-model="form.url" placeholder="站点 URL，例如：https://chat.deepseek.com" />
      <button type="submit" class="primary-btn">添加站点</button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
  </div>
</template>

<style>
.popup {
  min-width: 420px;
  max-width: 480px;
  padding: 16px;
  box-sizing: border-box;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
}
.title {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
  text-align: center;
}
.site-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
  max-height: 260px;
  overflow-y: auto;
}
.site-item {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #fff;
  cursor: pointer;
  gap: 8px;
}
.site-item:hover {
  background: #f9fafb;
}
.site-icon {
  width: 20px;
  height: 20px;
  border-radius: 4px;
}
.site-name {
  font-size: 14px;
  font-weight: 500;
}
.site-url {
  flex: 1;
  margin-left: 4px;
  font-size: 12px;
  color: #6b7280;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.delete-btn {
  border: none;
  outline: none;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  padding: 4px;
}
.delete-btn:hover {
  color: #ef4444;
}
.empty {
  margin: 0;
  padding: 8px 0;
  font-size: 13px;
  color: #9ca3af;
  text-align: center;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-top: 1px solid #e5e7eb;
  padding-top: 10px;
}
.form-title {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 500;
}
.form input {
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid #d1d5db;
  font-size: 13px;
}
.form input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 1px rgba(59, 130, 246, 0.35);
}
.primary-btn {
  margin-top: 4px;
  padding: 6px 8px;
  border-radius: 6px;
  border: none;
  background: #3b82f6;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}
.primary-btn:hover {
  background: #2563eb;
}
.error {
  margin: 0;
  font-size: 12px;
  color: #dc2626;
}
</style>
