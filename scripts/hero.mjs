import { readFileSync } from 'node:fs'
import { canvas } from './svg.mjs'

// The public avatar is sampled as a 61 × 61 grid. A dot is empty, 1–f are brightness levels.
const pixels = readFileSync(new URL('./avatar.txt', import.meta.url), 'utf8').trimEnd().split(/\r?\n/)
const blues = ['#07182d', '#082454', '#0b326c', '#103e85', '#10499e', '#1359bb',
  '#176bd5', '#237eec', '#2e95ff', '#43acff', '#56baff', '#78d3ff', '#a3e5ff', '#c7f3ff', '#f5ffff']
const letters = {
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  N: ['10001','11001','11001','10101','10011','10011','10001'],
  D: ['11110','10001','10001','10001','10001','10001','11110'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  U: ['10001','10001','10001','10001','10001','10001','01110'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
}

export function hero(mobile) {
  const { rect, text, animate, save, w } = canvas({ mobile, dark: true })
  const h = mobile ? 160 : 276
  const start = mobile ? 151 : 293
  const step = mobile ? 8 : 16
  const top = mobile ? 45 : 77
  const right = start + 35 * step
  const offset = mobile ? 9 : 16
  const scale = mobile ? .55 : 1
  const lanes = Array.from({ length: 16 }, () => Array(15).fill(''))
  pixels.forEach((line, y) => [...line].forEach((v, x) => {
    if (v === '.') return
    const lane = (x * 7 + y * 13 + x * y) % lanes.length
    lanes[lane][parseInt(v, 16) - 1] += `M${x * 4} ${y * 4}h3.35v3.35h-3.35Z`
  }))
  const portrait = lanes.map((paths, i) => animate(paths.map((d, k) =>
    d ? `<path d="${d}" fill="${blues[k]}"/>` : '').join(''), i * 48, 'pulse')).join('\n')

  const rows = Array.from({length: 7}, (_, y) =>
    [...'ANDRUS'].map(ch => letters[ch][y]).join('0'))
  const tiles = Array.from({ length: 35 }, (_, x) => {
    const column = rows.map((row, y) => {
      const lit = row[x] === '1'
      const level = 9 - Math.floor(y * .52) + ((x + 2 * y) % 3)
      return rect(start + x * step, top + y * step, step * .89, step * .89,
        lit ? blues[level] : '#0b1d33', step * .11)
    }).join('')
    return animate(column, 110 + x * 23, 'pulse')
  }).join('\n')
  const content = `<defs>
    <radialGradient id="halo"><stop stop-color="#0d3469"/><stop offset="1" stop-color="#050d1b"/></radialGradient>
    <radialGradient id="flash"><stop stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#7ae4ff" stop-opacity=".52"/><stop offset="1" stop-color="#268dff" stop-opacity="0"/></radialGradient>
    <linearGradient id="beam"><stop stop-color="#39cdff" stop-opacity="0"/><stop offset=".5" stop-color="#dcfaff"/><stop offset="1" stop-color="#39cdff" stop-opacity="0"/></linearGradient>
    <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="1.2" height="1.2" fill="#1b3b62"/></pattern>
  </defs>
  ${rect(.5, .5, w - 1, h - 1, '#050d1b', 14, ' stroke="#1c3858"')}
  ${rect(1, 1, w - 2, h - 2, 'url(#dots)', 14)}
  <g transform="translate(${offset} ${(h - 244 * scale) / 2}) scale(${scale})">
    ${rect(0, 0, 244, 244, 'url(#halo)', 4)}
    ${portrait}
    <g class="flare">
      <circle cx="154" cy="78" r="37" fill="url(#flash)"/>
      ${rect(90, 77, 132, 1.5, 'url(#beam)')}
    </g>
    <path d="M1 14V1H14 M230 1H243V14 M243 230V243H230 M14 243H1V230" stroke="#6bbfff" stroke-width="2" fill="none"/>
  </g>
  ${tiles}
  ${text(start, mobile ? 29 : 48, 'ANDRUS DÍAZ', mobile ? 14 : 18, '#e8f6ff', 700, 'start', ' letter-spacing="1.4"')}
  ${text(right, mobile ? 29 : 48, '@AndrusGerman', mobile ? 13 : 17, '#76c7ff', 400, 'end')}
  ${animate(text(start, mobile ? 124 : 225, mobile ? 'Fundador de Kaido  /  SRE' : 'Ingeniero de software   /   Fundador de Kaido   /   SRE', mobile ? 15 : 19, '#eaf6ff', 600, 'start', ' class="sans"'), 500)}
  ${animate(rect(start, mobile ? 138 : 241, mobile ? 6 : 8, mobile ? 6 : 8, '#2f9fff', 1)
    + text(start + (mobile ? 13 : 18), mobile ? 146 : 251, 'Venezuela', mobile ? 12 : 15, '#a0bfdc')
    + text(right, mobile ? 146 : 251, 'andrusdiaz.dev ↗', mobile ? 12 : 15, '#69c6ff', 500, 'end'), 720)}`
  save('hero', h, 'Andrus Díaz · Ingeniero de software, fundador de Kaido y SRE en Venezuela', content,
    `@keyframes build{0%{opacity:.24}5%,90%{opacity:1}100%{opacity:.24}}
     @keyframes flash{0%,40%,100%{opacity:.45}50%{opacity:1}}
     .pulse{animation:build 11s ease-in-out infinite backwards}
     .flare{animation:flash 5s ease-in-out infinite}`, true)
}
