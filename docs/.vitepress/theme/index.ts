import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import DiagramZoom from './DiagramZoom.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, {
    'layout-bottom': () => h(DiagramZoom),
  }),
  enhanceApp() {
    // 目前只使用 VitePress 原生能力 + Mermaid 插件，不额外引入 UI 框架。
  },
} satisfies Theme