import { mkdirSync, writeFileSync } from 'node:fs'

export const modes = [
  { dark: true, mobile: false }, { dark: false, mobile: false },
  { dark: true, mobile: true }, { dark: false, mobile: true },
]

function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export function canvas({ dark, mobile }, w = mobile ? 448 : 896) {
  const c = dark ? {
    bg: '#080f1c', line: '#20344e', ink: '#eef6ff', sub: '#a3b7ce',
    accent: '#62c7ff', blue: '#2b86ff', tile: '#0f2036',
    levels: ['#142942', '#0f438f', '#1462c7', '#258af8', '#56bdff', '#acf1ff'],
  } : {
    bg: '#f8fbff', line: '#d2e1f2', ink: '#0c2341', sub: '#425f80',
    accent: '#075fb7', blue: '#1970dd', tile: '#eaf3ff',
    levels: ['#e1ebf6', '#a8daff', '#62b8ff', '#2286f0', '#0d5bbe', '#0b3486'],
  }
  function rect(x, y, width, height, color, radius = 0, attr = '') {
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${color}"${attr}/>`
  }
  function text(x, y, content, size = 16, color = c.ink, weight = 400, align = 'start', attr = '') {
    return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${align}"${attr}>${escape(content)}</text>`
  }
  function heading(title, hint = '', x = 24, y = 39) {
    return rect(x, y - 13, 12, 12, c.blue, 2) + text(x + 23, y, title, 19, c.ink, 700)
      + text(w - 24, y, hint, mobile ? 14 : 15, c.sub, 400, 'end')
  }
  function animate(content, delay = 0, animation = 'rise') {
    return `<g class="${animation}" style="animation-delay:${delay}ms">${content}</g>`
  }
  function save(name, height, title, body, css = '', bare = false) {
    const dir = new URL(mobile ? '../assets/mobile/' : '../assets/', import.meta.url)
    mkdirSync(dir, { recursive: true })
    const file = new URL(`${name}${dark ? '' : '-light'}.svg`, dir)
    const frame = bare ? '' : rect(.5, .5, w - 1, height - 1, c.bg, 14, ` stroke="${c.line}"`)
    writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${height}" viewBox="0 0 ${w} ${height}" role="img">
<title>${escape(title)}</title>
<style>
text{font-family:'SFMono-Regular',Consolas,'Liberation Mono',monospace}
.sans{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}
@keyframes rise{from{opacity:.05;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
@keyframes on{from{opacity:.08}to{opacity:1}}
.rise{animation:rise .55s ease-out backwards}.on{animation:on .48s ease-out backwards}
${css}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${frame}
${body}
</svg>
`)
  }
  return { w, c, text, rect, heading, animate, save }
}
