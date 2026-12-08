import displayFont from '@fontsource/space-grotesk/files/space-grotesk-latin-600-normal.woff?url'
import monoFont from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?url'

export const FONT_DISPLAY = displayFont
export const FONT_MONO = monoFont

export const COLORS = {
  bg: '#03060a',
  mint: '#5ff5d2',
  teal: '#2bb8a3',
  amber: '#ffa45c',
  copper: '#e0794a',
  gold: '#d8a74a',
  ice: '#9fd8ff',
}

// Deterministic PRNG so geometry is stable between renders (and lint-pure).
export function mulberry32(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
