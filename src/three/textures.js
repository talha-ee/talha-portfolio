import { useEffect, useState } from 'react'
import * as THREE from 'three'

const cache = new Map()
const loader = new THREE.TextureLoader()

export function thumbUrl(cover) {
  return cover ? `./thumbs/${cover}.webp` : null
}

export function thumbFromSrc(src) {
  return src.replace('./figures/', './thumbs/').replace(/\.(png|jpe?g|webp)$/i, '.webp')
}

export function loadTexture(url) {
  if (!cache.has(url)) {
    cache.set(url, new Promise((resolve, reject) => {
      loader.load(url, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 8
        resolve(texture)
      }, undefined, reject)
    }))
  }
  return cache.get(url)
}

// Loads a texture only once `enabled` becomes true (panels far from view never download).
export function useLazyTexture(url, enabled) {
  const [state, setState] = useState({ url: null, texture: null })
  useEffect(() => {
    if (!enabled || !url) return undefined
    let alive = true
    loadTexture(url).then((texture) => { if (alive) setState({ url, texture }) }).catch(() => {})
    return () => { alive = false }
  }, [url, enabled])
  return state.url === url ? state.texture : null
}

// A generated "blueprint" card for projects without a figure.
export function makeBlueprintTexture(project) {
  const canvas = document.createElement('canvas')
  canvas.width = 1280
  canvas.height = 880
  const ctx = canvas.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 1280, 880)
  grad.addColorStop(0, '#061316')
  grad.addColorStop(1, '#0b0f17')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 1280, 880)
  ctx.strokeStyle = 'rgba(95,245,210,0.08)'
  ctx.lineWidth = 1
  for (let x = 0; x < 1280; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 880); ctx.stroke() }
  for (let y = 0; y < 880; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke() }
  // Streaming pipeline glyph
  ctx.strokeStyle = 'rgba(95,245,210,0.85)'
  ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(120, 470); ctx.lineTo(1160, 470); ctx.stroke()
  for (let i = 0; i < 6; i += 1) {
    const x = 170 + i * 165
    ctx.fillStyle = i === 5 ? 'rgba(255,164,92,0.18)' : 'rgba(95,245,210,0.10)'
    ctx.strokeStyle = i === 5 ? 'rgba(255,164,92,0.9)' : 'rgba(95,245,210,0.75)'
    ctx.fillRect(x, 380 - (i % 2) * 14, 100, 180)
    ctx.strokeRect(x, 380 - (i % 2) * 14, 100, 180)
  }
  ctx.fillStyle = '#5ff5d2'
  ctx.font = '500 30px "JetBrains Mono", monospace'
  ctx.fillText(`${project.index} / ${project.kind.toUpperCase()}`, 80, 110)
  ctx.fillStyle = '#e9f6f3'
  ctx.font = '600 72px "Space Grotesk", sans-serif'
  ctx.fillText(project.title, 80, 200)
  ctx.fillStyle = '#ffa45c'
  ctx.font = '600 120px "Space Grotesk", sans-serif'
  ctx.fillText(project.metric, 80, 780)
  const metricWidth = ctx.measureText(project.metric).width
  ctx.fillStyle = 'rgba(233,246,243,0.6)'
  ctx.font = '500 28px "JetBrains Mono", monospace'
  ctx.fillText(project.metricLabel.toUpperCase(), 80 + metricWidth + 40, 770)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
