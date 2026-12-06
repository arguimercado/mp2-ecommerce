import type { Category } from '@/types/product'

/**
 * Generated, themed product illustrations (spec default: "generated placeholders").
 * Returned as inline SVG data URIs, so they always load and need no network.
 * Swap a product's `image` for a real photo URL at any time.
 */

type Palette = readonly [dark: string, light: string]

const PALETTES: Readonly<Record<Category, readonly Palette[]>> = {
  coffee: [
    ['#6b4226', '#c08552'],
    ['#3e2723', '#8d6e63'],
    ['#7b3f00', '#d2a679'],
    ['#4e342e', '#a1887f'],
    ['#5d4037', '#c9a27e'],
    ['#2d1b12', '#9c6644'],
  ],
  tea: [
    ['#2e7d32', '#a5d6a7'],
    ['#556b2f', '#c5e1a5'],
    ['#8d5524', '#e0b084'],
    ['#33691e', '#dce775'],
    ['#7a5c1e', '#f0d9a0'],
  ],
  equipment: [
    ['#37474f', '#b0bec5'],
    ['#263238', '#90a4ae'],
    ['#455a64', '#cfd8dc'],
    ['#3e4a59', '#a7b4c2'],
    ['#5c6b73', '#dfe6e9'],
  ],
}

const bean = (x: number, y: number, scale: number, angle: number, stroke: string): string => `
  <g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <ellipse rx="70" ry="100" fill="#fff" fill-opacity="0.92"/>
    <path d="M0 -92 C -38 -40 38 40 0 92" stroke="${stroke}" stroke-width="11" fill="none" stroke-linecap="round"/>
  </g>`

function motif(category: Category, dark: string, variant: number): string {
  const tilt = (variant % 3) * 8 - 8
  switch (category) {
    case 'coffee':
      return bean(400, 300, 1, -25 + tilt, dark) + bean(250, 390, 0.55, 30, dark) + bean(560, 200, 0.5, -60, dark)
    case 'tea':
      return `
  <g transform="translate(400 300) rotate(${35 + tilt})">
    <path d="M0 -150 C 105 -90 105 70 0 150 C -105 70 -105 -90 0 -150 Z" fill="#fff" fill-opacity="0.92"/>
    <path d="M0 -125 L0 140" stroke="${dark}" stroke-width="8" stroke-linecap="round"/>
    <path d="M0 -60 L45 -95 M0 0 L52 -38 M0 60 L45 25 M0 -30 L-45 -65 M0 30 L-50 -5 M0 90 L-40 60" stroke="${dark}" stroke-width="6" stroke-linecap="round"/>
  </g>`
    case 'equipment':
      return `
  <g transform="translate(385 330) rotate(${tilt / 2})">
    <rect x="-95" y="-70" width="170" height="160" rx="22" fill="#fff" fill-opacity="0.92"/>
    <path d="M75 -35 h22 a42 42 0 0 1 0 84 h-22" stroke="#fff" stroke-opacity="0.92" stroke-width="20" fill="none"/>
    <rect x="-120" y="95" width="220" height="16" rx="8" fill="#fff" fill-opacity="0.92"/>
    <path d="M-45 -105 c-18 -22 18 -38 0 -62 M5 -105 c-18 -22 18 -38 0 -62 M55 -105 c-18 -22 18 -38 0 -62" stroke="#fff" stroke-opacity="0.7" stroke-width="10" fill="none" stroke-linecap="round"/>
  </g>`
  }
}

/** Builds a themed SVG illustration for a product as a data URI. */
export function placeholderImage(category: Category, variant: number): string {
  const palettes = PALETTES[category]
  const [dark, light] = palettes[Math.abs(variant) % palettes.length]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${light}"/>
      <stop offset="1" stop-color="${dark}"/>
    </linearGradient>
    <pattern id="d" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="2.5" fill="#fff" fill-opacity="0.12"/>
    </pattern>
  </defs>
  <rect width="800" height="600" fill="url(#g)"/>
  <rect width="800" height="600" fill="url(#d)"/>
  ${motif(category, dark, variant)}
</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
