import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp() {
    // 目前只使用 VitePress 原生能力 + Mermaid 插件，不额外引入 UI 框架。
  },
} satisfies Theme