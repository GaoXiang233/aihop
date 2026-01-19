# Aihop

一个可以在多个 AI 聊天网站之间快速导航和切换的浏览器扩展，基于 [Plasmo](https://www.plasmo.com) 和 [Vue 3](https://vuejs.org/) 构建，使用 TypeScript 编写，兼容 Chrome 与 Microsoft Edge（Manifest V3）。

内置 DeepSeek、通义千问、豆包等常用 AI 网站，并支持自定义添加、删除网站，实现一键跳转。

## 技术栈

- 浏览器扩展框架：Plasmo (MV3)
- 前端框架：Vue 3
- 语言：TypeScript
- 打包与开发：Plasmo 内置工具链

## 功能概览

- 快捷导航菜单：点击扩展图标弹出导航面板，列出所有已配置 AI 聊天网站
- 右键菜单支持：在页面任意位置右键，通过「Aihop 快速导航」子菜单快速跳转
- 网站信息展示：每个网站条目显示站点名称、URL
- 一键跳转：点击站点条目即可在新标签页中打开对应网站，如已存在相同站点标签，则优先切换到已有标签
- 智能自动填充：跳转链接支持携带 `q` 参数（如 `?q=hello`），扩展会自动将内容填充到目标站点的对话框中（仅限已配置的站点）
- 站点列表管理：
  - 内置站点：DeepSeek、通义千问、豆包
  - 自定义站点：支持添加任意 AI 聊天网站
  - 删除站点：可移除不需要的站点

## 目录结构概览

下面是项目中主要目录和文件的作用说明：

```text
├─ assets/              # 静态资源（图标等）
├─ background/          # 后台服务 Worker
│  └─ index.ts          # 处理右键菜单、标签页管理与站点存储逻辑
├─ build/               # 构建输出（开发/打包后生成）
│  ├─ chrome-mv3-dev/   # 开发构建结果，可加载进浏览器调试
│  └─ chrome-mv3-prod.zip  # 打包后的压缩包
├─ contents/            # 内容脚本（content scripts）
│  ├─ aihop-query-autofill.ts # 智能自动填充逻辑
│  ├─ plasmo-inline.vue   # 内联挂载示例
│  └─ plasmo-overlay.vue  # 覆盖层示例
├─ .plasmo/             # Plasmo 生成的中间文件和模板
├─ popup.vue            # 浏览器扩展弹窗页面（使用 Vue 3）
├─ package.json         # 项目配置与脚本
├─ pnpm-lock.yaml       # pnpm 依赖锁文件
└─ tsconfig.json        # TypeScript 配置
```

## 本地开发

### 环境要求

- Node.js（建议 18+）
- 包管理工具：pnpm

### 安装依赖

使用 pnpm：

```bash
pnpm install
```

### 启动开发环境

启动开发模式：

```bash
pnpm dev
```

Plasmo 会启动一个开发服务器，并在浏览器中加载扩展，支持热更新。

## 构建与打包

### 构建扩展

```bash
pnpm build
```

构建完成后，产物会输出到 `build/` 目录中。

### 打包发布

```bash
pnpm package
```

命令执行后会在 `build/` 目录下生成如 `chrome-mv3-prod.zip` 的压缩包，可用于提交到浏览器扩展商店。

## 在浏览器中加载扩展（以 Chrome 为例）

1. 执行 `pnpm build`。
2. 打开浏览器扩展管理页面。
3. 打开「开发者模式」。
4. 点击「加载已解压的扩展程序」。
5. 选择仓库中的 `build/chrome-mv3-dev` 或构建输出目录。

## 使用说明

### 快速导航

- 点击浏览器工具栏中的 Aihop 图标打开弹窗
- 在列表中点击任意站点条目：
  - 若该站点尚未在任何标签中打开，将在新标签页中打开
  - 若已有该站点的标签，则自动切换并激活该标签

### 管理站点列表

- 添加站点：
  - 在弹窗下方的「添加自定义站点」区域填写：
    - 站点名称，例如：DeepSeek
    - 站点 URL，例如：`https://chat.deepseek.com`
    - 图标 URL（可留空，默认使用 `站点 URL + /favicon.ico`）
  - 点击「添加站点」按钮，站点将出现在上方列表中
- 删除站点：
  - 在站点条目右侧点击「✕」按钮即可移除该站点
- 所有自定义站点会保存到浏览器本地存储中（`chrome.storage.local`），数据仅存储在本地
- 自动填充功能仅对配置列表中的站点生效，确保隐私安全

### Edge 中的安装

Edge 同样基于 Chromium，安装方式与 Chrome 基本一致：

1. 执行 `pnpm build`
2. 打开 `edge://extensions/`
3. 打开「开发人员模式」
4. 点击「加载解压缩的扩展」
5. 选择 `build/chrome-mv3-dev` 目录

## 代码风格

项目使用 Prettier 进行格式化，并配置了导入排序插件：

- 配置文件：[.prettierrc.mjs](file:///d:/Workspaces/aihop/.prettierrc.mjs)

建议在编辑器中启用「保存时自动格式化」，以保持统一的代码风格。

## 参考链接

- Plasmo 文档：https://docs.plasmo.com
- Vue 3 文档：https://cn.vuejs.org/
