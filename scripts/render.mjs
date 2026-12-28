import { canvas, modes } from './svg.mjs'
import { hero } from './hero.mjs'
import { icon } from './icons.mjs'

const timeline = [
  ['2026', 'Kaido', 'Fundé Kaido y lancé Pabilo y linko.store.', 'Lancé Pabilo y linko.store.'],
  ['2025–26', 'InsightOne / Agnostiko', 'Instrumenté servicios en GKE con OpenTelemetry.', 'Instrumenté GKE con OpenTelemetry.'],
  ['2024–25', 'Proper Business Solutions', 'Automaticé solicitudes de permisos por WhatsApp.', 'Automaticé permisos por WhatsApp.'],
  ['2022–24', 'Kuarere / Babel', 'Migré microservicios de App Engine a Kubernetes.', 'Migré servicios a Kubernetes.'],
  ['2018–22', 'LinkoSoftware', 'Desarrollé sistemas de seguimiento de entregas.', 'Desarrollé el seguimiento de entregas.'],
]

const tools = [
  'Go', 'TypeScript', 'Python', 'Node.js', 'Angular', 'React', 'Flutter', 'Astro', 'PostgreSQL', 'Redis',
  'MongoDB', 'Docker', 'Kubernetes', 'Google Cloud', 'AWS', 'GitHub Actions', 'OpenTelemetry', 'Prometheus', 'Grafana', 'Linux',
]

const projects = [
  ['Vektun', 'Go', 'Cómputo en GPU y redes neuronales', 'con Go y Vulkan.', '110000011/110000011/011000110/011000110/001101100/001101100/000111000/000111000/000010000'],
  ['IronMind', 'Go', 'Dos tanques aprenden a luchar', 'con redes entrenadas en Vektun.', '000010000/000010000/110010011/111111111/101111101/101111101/111111111/110000011/110000011'],
  ['pabilo-sdk-ts', 'TypeScript', 'SDK para integrar pagos venezolanos', 'en aplicaciones web.', '001111100/010000010/100100001/101111101/100101001/101100001/100000001/010000010/001111100'],
  ['go-criteria', 'Go', 'Filtros de consulta reutilizables', 'con el patrón Criteria.', '111111111/011111110/001111100/000111000/000111000/000111000/000110000/000100000/000000000'],
  ['rose-multi-lang', 'TypeScript', 'Una rosa 3D con 22.186 frases', 'de amor en 180 idiomas.', '001101100/011010110/101101101/110111011/011010110/001111100/000010011/011010110/000111000'],
  ['aura-mesh', 'JavaScript', 'Una malla de luz que responde', 'a los gestos de las manos.', '000010000/001010100/010010010/100101001/101000101/010000010/001000100/000101000/000010000'],
]

function history(mode) {
  const { mobile } = mode
  const { c, w, rect, text, heading, animate, save } = canvas(mode)
  const step = mobile ? 64 : 42
  const end = 80 + step * (timeline.length - 1)
  let body = heading('trayectoria', 'git log --graph') + rect(29, 78, 2, end - 78, c.blue)
  timeline.forEach(([date, place, note, shortNote], i) => {
    const y = 80 + step * i
    const node = i ? rect(25, y - 5, 10, 10, c.blue, 2)
      : rect(22, y - 8, 16, 16, c.accent, 4) + rect(26, y - 4, 8, 8, c.bg, 1)
    const line = node + text(52, y + 6, date, 16, c.accent, 600)
      + text(137, y + 6, place, 18, c.ink, 600, 'start', ' class="sans"')
      + text(mobile ? 52 : 388, mobile ? y + 31 : y + 6, mobile ? shortNote : note, mobile ? 18 : 17, c.sub, 400, 'start', ' class="sans"')
    body += animate(line, 85 * i)
  })
  save('timeline', end + (mobile ? 58 : 34), 'Trayectoria profesional de Andrus Díaz desde 2018', body)
}

function stack(mode) {
  const { dark, mobile } = mode
  const { c, w, text, rect, heading, animate, save } = canvas(mode)
  const columns = mobile ? 4 : 10
  const pitch = mobile ? 85 : 92
  const step = (w - 24) / columns
  let body = heading('stack', 'ls ~/stack')
  tools.forEach((name, i) => {
    const x = Math.round(12 + (i % columns + .5) * step)
    const y = 64 + Math.floor(i / columns) * pitch
    const label = { 'GitHub Actions': 'Actions', 'OpenTelemetry': 'OTel', 'Google Cloud': 'GCP' }[name] ?? name
    const item = rect(x - 26, y, 52, 49, c.tile, 10) + icon(name, x - 16, y + 8, 32, dark)
      + text(x, y + 69, label, mobile ? 17 : 14.5, c.ink, 500, 'middle', ' class="sans"')
    body += animate(item, i * 42)
  })
  save('stack', 64 + tools.length / columns * pitch + 10, tools.join(' · '), body)
}

function links(mode) {
  const { mobile } = mode
  const { heading, save } = canvas(mode)
  save('projects', 58, 'Proyectos de código abierto', heading('proyectos', 'gh repo list'), '', true)
  const card = canvas(mode, mobile ? 222 : 439)
  const { c, w, rect, text, animate } = card
  projects.forEach(([slug, language, first, last, pixelArt]) => {
    const pad = mobile ? 14 : 22
    const rows = mobile ? [] : [first, last]
    if (mobile) {
      let line = ''
      for (const word of (first + ' ' + last).split(' ')) {
        if ((line + word).length > 23) { rows.push(line.trim()); line = '' }
        line += word + ' '
      }
      rows.push(line.trim())
    }
    const h = mobile ? 210 : 158
    let body = text(pad, mobile ? 76 : 41, slug, mobile ? 16.5 : 21, c.accent, 700)
    const unit = mobile ? 4 : 5
    pixelArt.split('/').forEach((row, y) => [...row].forEach((bit, x) => {
      if (bit === '1') body += animate(rect((mobile ? pad : w - 67) + x * unit, 17 + y * unit, unit - .65, unit - .65, c.levels[2 + (x + y) % 4], .5), (x + y) * 45, 'on')
    }))
    rows.forEach((line, i) => {
      body += text(pad, (mobile ? 105 : 78) + i * 22, line, mobile ? 17 : 17.5, c.ink, 400, 'start', ' class="sans"')
    })
    body += rect(pad, h - 34, 10, 10, c.blue, 2) + text(pad + 19, h - 23, language, 15, c.sub)
      + text(w - pad, h - 22, '↗', 21, c.accent, 500, 'end')
    card.save(slug, h, slug + ' · ' + first + ' ' + last, body)
  })
}

function footer(mode) {
  const { mobile } = mode
  const { w, c, text, rect, save } = canvas(mode)
  let body = text(22, 35, '$', 17, c.accent, 700) + text(43, 35, 'git push origin main', 16, c.ink, 600)
    + text(w - 22, 35, '100%  ✓', 16, c.accent, 700, 'end')
  const count = mobile ? 40 : 85
  const unit = (w - 42) / count
  for (let i = 0; i < count; i++) {
    body += rect(22 + i * unit, 51, unit - 2, 9, c.levels[2 + Math.floor(i * 3 / count)], 1.5,
      ` class="bar" style="animation-delay:${i * (mobile ? 36 : 18)}ms"`)
  }
  save('footer', 82, 'git push origin main · 100%', body,
    '@keyframes write{0%{opacity:.12}7%,90%{opacity:1}100%{opacity:.12}}.bar{animation:write 10s ease infinite backwards}')
}

function contact() {
  const { c, text, save } = canvas({ mobile: false, dark: true }, 210)
  const small = canvas({ mobile: true, dark: true }, 124)
  const marks = {
    web: ['Web', '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2q-9 10 0 20q9-10 0-20"/>'],
    linkedin: ['LinkedIn', '<rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 11v6m0-10v.4M11.5 11v6m0-3a3 3 0 0 1 6 0v3"/>'],
    dev: ['DEV.to', '<path d="M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>'],
    mail: ['Correo', '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>'],
  }
  for (const [name, [title, mark]] of Object.entries(marks)) {
    const art = `<g transform="translate(18 18)" fill="none" stroke="${c.accent}" stroke-width="2" stroke-linecap="round">${mark}</g>`
    save(name, 60, title, art + text(55, 38, title, 23, c.ink, 600, 'start', ' class="sans"')
      + text(189, 38, '↗', 22, c.accent, 400, 'end'))
    small.save(name, 88, title, art.replace('18 18', '50 15')
      + text(62, 69, title, 22, c.ink, 600, 'middle', ' class="sans"'))
  }
}

hero(false)
hero(true)
contact()
for (const mode of modes) {
  history(mode)
  stack(mode)
  links(mode)
  footer(mode)
}
