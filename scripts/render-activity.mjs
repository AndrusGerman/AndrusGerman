import { getActivity } from './activity.mjs'
import { canvas, modes } from './svg.mjs'

const number = n => n.toLocaleString('es-VE')
const months = 'ene feb mar abr may jun jul ago sep oct nov dic'.split(' ')
const dateLabel = day => `${+day.date.slice(8)} ${months[+day.date.slice(5,7) - 1]} ${day.date.slice(0,4)}`
const daysLabel = n => n + (n === 1 ? ' día' : ' días')
const data = await getActivity()
const days = data.weeks.flat()
const period = dateLabel(days[0]) + ' – ' + dateLabel(days.at(-1))
const counts = data.weeks.map(week => week.reduce((sum, d) => sum + d.count, 0))
const peak = Math.max(...counts, 1)
const maxDay = Math.max(...days.map(d => d.count), 1)
const bytes = data.languages.reduce((sum, l) => sum + l.bytes, 0)
const top = data.languages.slice(0, 4)
const rest = bytes - top.reduce((sum, l) => sum + l.bytes, 0)
if (rest) top.push({ name: 'Otros', bytes: rest })
const legend = top.map(l => ({ name: l.name, share: l.bytes * 100 / bytes }))

for (const mode of modes) {
  const { mobile } = mode
  const { w, c, text, rect, heading, animate, save } = canvas(mode)
  const sectionHeight = 260
  const x = mobile ? 0 : 448
  const y = mobile ? sectionHeight : 0
  const mapTop = y + sectionHeight
  const levels = [4, 3, 5, 2, 1].map(i => c.levels[i])
  let body = heading('actividad', '', 24) + text(424, 39, 'por semana', 15, c.sub, 400, 'end')
  body += text(23, 95, number(data.total), 44, c.ink, 700)
    + text(424, 93, 'contribuciones', 17, c.accent, 500, 'end')
  const barStep = 402 / counts.length
  counts.forEach((count, i) => {
    let column = ''
    const size = Math.ceil(count / peak * 11)
    for (let n = 0; n < 11; n++) {
      column += rect(24 + Math.round(i * barStep), 166 - 5.5 * n, 5.5, 4.2,
        n >= size ? c.tile : c.levels[2 + Math.floor(n / 3)], .7)
    }
    body += animate(column, i * 13, 'on')
  })
  const stats = [[data.commits, 'commits públicos'], [data.repos, 'repos propios'], [data.stars, 'estrellas']]
  stats.forEach(([value, label], i) => {
    const pos = [24, 185, 332][i]
    body += text(pos, 212, number(value), 26, c.ink, 600)
      + text(pos, 235, label, 14, c.sub)
  })

  body += mobile ? rect(24, y, 400, 1, c.line) : rect(x, 24, 1, 212, c.line)
  body += rect(x + 24, y + 26, 12, 12, c.blue, 2)
    + text(x + 47, y + 39, 'lenguajes', 19, c.ink, 700)
    + text(x + 424, y + 39, 'por bytes', 15, c.sub, 400, 'end')
  let accumulated = 0
  let current = 0
  legend.forEach(({ name, share }, i) => {
    const pos = y + 85 + i * 33
    body += rect(x + 220, pos - 11, 11, 11, levels[i], 2)
      + text(x + 241, pos, name, 16)
      + text(x + 424, pos, share.toFixed(1).replace('.', ',') + '%', 16, c.sub, 500, 'end')
    accumulated += share
    const stop = Math.round(accumulated)
    while (current < stop) {
      const cell = rect(x + 24 + current % 10 * 17, y + 65 + Math.floor(current / 10) * 17, 14, 14, levels[i], 2)
      body += animate(cell, current++ * 8, 'on')
    }
  })

  body += rect(24, mapTop, w - 48, 1, c.line)
    + heading('rachas', period, 24, mapTop + 41)
  const pitch = (w - 46) / data.weeks.length
  const row = mobile ? 10 : 16
  let lastMonth = ''
  data.weeks.forEach((week, i) => {
    const pos = Math.round(24 + i * pitch)
    const month = week[0].date.slice(0, 7)
    if (month !== lastMonth && i <= data.weeks.length - 2 && (i > 0 || data.weeks[3][0].date.startsWith(month))) {
      body += text(pos, mapTop + 76, months[+month.slice(5) - 1], mobile ? 12 : 14, c.sub)
    }
    lastMonth = month
    const column = week.map(({ count, date }) => {
      const level = count ? Math.max(1, Math.ceil(5 * Math.sqrt(count / maxDay))) : 0
      const tile = rect(pos, mapTop + 88 + new Date(date).getUTCDay() * row, mobile ? 6 : 13, row - 2, c.levels[level], mobile ? 1 : 2)
      return `<g><title>${date} · ${count}</title>${tile}</g>`
    }).join('')
    body += animate(column, i * 17, 'on')
  })
  const base = mapTop + 88 + 7 * row + 32
  body += text(24, base, 'Actual', 16, c.sub)
    + text(96, base, daysLabel(data.currentStreak), 18, c.accent, 700)
    + text(mobile ? 232 : 252, base, 'Máxima', 16, c.sub)
    + text(mobile ? 305 : 325, base, daysLabel(data.longestStreak), 18, c.accent, 700)
  if (!mobile) {
    body += text(649, base, 'menos', 14, c.sub)
    c.levels.forEach((color, i) => { body += rect(708 + i * 18, base - 12, 14, 14, color, 2) })
    body += text(872, base, 'más', 14, c.sub, 400, 'end')
  }
  const title = `${period} · ${number(data.total)} contribuciones · ${data.repos} repositorios propios · Racha máxima de ${daysLabel(data.longestStreak)}`
  save('activity', base + 29, title, body)
}
