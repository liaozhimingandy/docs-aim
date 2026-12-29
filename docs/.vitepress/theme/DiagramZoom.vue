<template>
  <span class="aim-diagram-zoom-sentinel" aria-hidden="true" />
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'

/**
 * 为文档中的 Mermaid 图注入缩放/拖拽控件。
 *
 * 不包裹 Vue 管理的 .mermaid 根节点，而是把控件与舞台放在该节点内部：
 * 主题切换时 vitepress-plugin-mermaid 会通过 v-html 重写 .mermaid 的内容，
 * MutationObserver 检测到新的直接子级 <svg> 后会重新注入控件，避免控件被覆盖。
 */

const MIN_SCALE = 0.5
const MAX_SCALE = 3
const ZOOM_STEP = 0.25

const route = useRoute()
let observer: MutationObserver | null = null
let scanScheduled = false
let routeTimer: number | undefined

interface ZoomState {
  scale: number
  tx: number
  ty: number
}

function clampScale(value: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(value * 100) / 100))
}

function enhanceDiagram(el: HTMLElement): void {
  // 已注入控件：跳过（主题切换时 Vue 会重建内部节点，此时 stage 不存在）
  if (el.querySelector(':scope > .aim-diagram-stage')) return

  // vitepress-plugin-mermaid 渲染后的根节点内应有一个直接 <svg>
  if (!el.querySelector(':scope > svg')) return

  el.classList.add('aim-diagram')

  const toolbar = document.createElement('div')
  toolbar.className = 'aim-diagram-toolbar'
  toolbar.setAttribute('role', 'toolbar')
  toolbar.setAttribute('aria-label', '图表缩放控制')

  const zoomOutBtn = document.createElement('button')
  zoomOutBtn.type = 'button'
  zoomOutBtn.className = 'aim-diagram-btn'
  zoomOutBtn.textContent = '−'
  zoomOutBtn.title = '缩小（快捷键 -）'
  zoomOutBtn.setAttribute('aria-label', '缩小图表')

  const zoomLabel = document.createElement('span')
  zoomLabel.className = 'aim-diagram-zoom-label'
  zoomLabel.textContent = '100%'

  const zoomInBtn = document.createElement('button')
  zoomInBtn.type = 'button'
  zoomInBtn.className = 'aim-diagram-btn'
  zoomInBtn.textContent = '+'
  zoomInBtn.title = '放大（快捷键 +）'
  zoomInBtn.setAttribute('aria-label', '放大图表')

  const resetBtn = document.createElement('button')
  resetBtn.type = 'button'
  resetBtn.className = 'aim-diagram-btn aim-diagram-btn-reset'
  resetBtn.textContent = '重置'
  resetBtn.title = '重置缩放与位置（快捷键 0）'
  resetBtn.setAttribute('aria-label', '重置图表视图')

  const hint = document.createElement('span')
  hint.className = 'aim-diagram-hint'
  hint.textContent = '拖拽平移'

  toolbar.append(zoomOutBtn, zoomLabel, zoomInBtn, resetBtn, hint)

  const stage = document.createElement('div')
  stage.className = 'aim-diagram-stage'
  stage.tabIndex = 0
  stage.setAttribute('role', 'group')
  stage.setAttribute('aria-label', '可缩放图表，支持拖拽平移')

  const content = document.createElement('div')
  content.className = 'aim-diagram-content'

  // 把原 svg 及插件附加的隐藏元素整体迁入舞台
  while (el.firstChild) content.appendChild(el.firstChild)
  stage.appendChild(content)
  el.append(toolbar, stage)

  const state: ZoomState = { scale: 1, tx: 0, ty: 0 }

  const render = () => {
    content.style.transform = `translate(${state.tx}px, ${state.ty}px) scale(${state.scale})`
    zoomLabel.textContent = `${Math.round(state.scale * 100)}%`
    // 未放大时保留页面纵向滚动；放大后禁用触摸滚动以便拖拽平移
    stage.style.touchAction = state.scale > 1 ? 'none' : 'pan-y'
  }

  const setZoom = (nextScale: number) => {
    state.scale = clampScale(nextScale)
    if (state.scale === 1) {
      state.tx = 0
      state.ty = 0
    }
    render()
  }

  const zoomIn = () => setZoom(state.scale + ZOOM_STEP)
  const zoomOut = () => setZoom(state.scale - ZOOM_STEP)
  const reset = () => {
    state.scale = 1
    state.tx = 0
    state.ty = 0
    render()
  }

  zoomInBtn.addEventListener('click', zoomIn)
  zoomOutBtn.addEventListener('click', zoomOut)
  resetBtn.addEventListener('click', reset)

  let dragging = false
  let pointerId = -1
  let startX = 0
  let startY = 0
  let startTx = 0
  let startTy = 0

  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.pointerType !== 'mouse' && state.scale <= 1) return
    // 避免从工具栏按钮启动拖拽
    if ((event.target as Element | null)?.closest('.aim-diagram-toolbar')) return
    dragging = true
    pointerId = event.pointerId
    startX = event.clientX
    startY = event.clientY
    startTx = state.tx
    startTy = state.ty
    stage.classList.add('is-dragging')
    try {
      stage.setPointerCapture(event.pointerId)
    } catch {
      // 某些环境不支持 pointer capture，不影响鼠标拖拽
    }
    event.preventDefault()
  })

  stage.addEventListener('pointermove', (event) => {
    if (!dragging || event.pointerId !== pointerId) return
    state.tx = startTx + (event.clientX - startX)
    state.ty = startTy + (event.clientY - startY)
    render()
  })

  const endDrag = (event: PointerEvent) => {
    if (!dragging || event.pointerId !== pointerId) return
    dragging = false
    pointerId = -1
    stage.classList.remove('is-dragging')
    if (stage.hasPointerCapture(event.pointerId)) {
      stage.releasePointerCapture(event.pointerId)
    }
  }
  stage.addEventListener('pointerup', endDrag)
  stage.addEventListener('pointercancel', endDrag)

  stage.addEventListener('dblclick', reset)

  stage.addEventListener('keydown', (event) => {
    if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      zoomIn()
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault()
      zoomOut()
    } else if (event.key === '0') {
      event.preventDefault()
      reset()
    } else if (state.scale > 1 && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault()
      const step = event.shiftKey ? 80 : 40
      if (event.key === 'ArrowLeft') state.tx -= step
      if (event.key === 'ArrowRight') state.tx += step
      if (event.key === 'ArrowUp') state.ty -= step
      if (event.key === 'ArrowDown') state.ty += step
      render()
    }
  })

  render()
}

function scanDiagrams(): void {
  document.querySelectorAll<HTMLElement>('.vp-doc .mermaid').forEach(enhanceDiagram)
}

function scheduleScan(): void {
  if (scanScheduled) return
  scanScheduled = true
  window.requestAnimationFrame(() => {
    scanScheduled = false
    scanDiagrams()
  })
}

onMounted(() => {
  scanDiagrams()
  observer = new MutationObserver(scheduleScan)
  observer.observe(document.body, { childList: true, subtree: true })
})

watch(
  () => route.path,
  async () => {
    await nextTick()
    // Mermaid 图异步渲染，路由切换后补扫两次；MutationObserver 会处理更晚的渲染
    window.setTimeout(scanDiagrams, 80)
    if (routeTimer) window.clearTimeout(routeTimer)
    routeTimer = window.setTimeout(scanDiagrams, 600)
  },
)

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  if (routeTimer) window.clearTimeout(routeTimer)
})
</script>