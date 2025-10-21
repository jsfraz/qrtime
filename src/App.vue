<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref, nextTick } from 'vue'
import QRCode from 'qrcode'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let timerId: number | null = null

function pad(n: number) {
  return n.toString().padStart(2, '0')
}

function currentTimeString() {
  const d = new Date()
  const hh = pad(d.getHours())
  const mm = pad(d.getMinutes())
  const ss = pad(d.getSeconds())
  return `${hh}:${mm}:${ss}`
}

async function draw() {
  const canvas = canvasRef.value
  if (!canvas) return

  // compute size based on vmin with a small padding to avoid overflow (e.g., 2vmin)
  const vmin = Math.min(window.innerWidth, window.innerHeight)
  const padding = Math.max(8, Math.floor((Math.min(window.innerWidth, window.innerHeight) * 0.02))) // px fallback
  const cssSize = vmin - padding

  // handle high-DPI displays
  const dpr = window.devicePixelRatio || 1
  const internalSize = Math.floor(cssSize * dpr)

  canvas.style.width = `${cssSize}px`
  canvas.style.height = `${cssSize}px`
  canvas.width = internalSize
  canvas.height = internalSize

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  const text = currentTimeString()
  console.info(text)

  // Use qrcode library to draw onto canvas
  try {
    await QRCode.toCanvas(canvas, text, {
      width: internalSize,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
  } catch (e) {
    // fallback: clear and draw text
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width / dpr, canvas.height / dpr)
    ctx.fillStyle = '#000'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `${Math.floor(cssSize / 10)}px monospace`
    ctx.fillText(text, (canvas.width / dpr) / 2, (canvas.height / dpr) / 2)
  }
}

function start() {
  draw()
  timerId = window.setInterval(draw, 1000)
}

function stop() {
  if (timerId !== null) {
    clearInterval(timerId)
    timerId = null
  }
}

onMounted(() => {
  // ensure DOM updated then start
  nextTick(() => {
    start()
    window.addEventListener('resize', () => {
      // debounce resize slightly
      window.requestAnimationFrame(draw)
    })
  })
})

onBeforeUnmount(() => {
  stop()
  window.removeEventListener('resize', draw)
})
</script>

<template>
  <div id="app-root">
    <canvas ref="canvasRef"></canvas>
  </div>
</template>

<style scoped>
:global(html, body, #app) {
  height: 100%;
  margin: 0;
  padding: 0;
  overscroll-behavior: none;
}

:global(body) {
  overflow: hidden; /* prevent any scrolling/overflow */
}

#app-root {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
}

canvas {
  width: 100vmin;
  height: 100vmin;
  max-width: 100%;
  max-height: 100%;
  display: block;
}
</style>
