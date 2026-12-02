// Panel de progreso: cangrejo pixel art (estilo Clawd), reloj tipo
// cuentakilómetros que corre solo, y un cometa de luz que recorre la barra.
// Se redibuja solo cuando pasa algo (una herramienta, un ayudante), no cada
// segundo: todo lo que se mueve lo mueve el propio SVG. `t` (segundos desde
// el inicio del turno) desfasa cada animación para que siga donde iba.

export type CrabRow = { what: string; model: string; tokens: number; isDone: boolean }

const PX = 2.5

// X cuerpo, e ojo (se dibuja aparte para parpadear)
const BODY = [
  '...XXXXXXXXXXXX...',
  '...XXeeXXXXeeXX...',
  '...XXeeXXXXeeXX...',
  'XXXXXXXXXXXXXXXXXX',
  'XXXXXXXXXXXXXXXXXX',
  '...XXXXXXXXXXXX...',
  '...XXXXXXXXXXXX...',
]
const LEGS_A = ['...X.X......X.X...', '...X.X......X.X...']
const LEGS_B = ['....X.X....X.X....', '....X.X....X.X....']
const CW = 18 * PX
const CH = 9 * PX

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)))

  return `#${((c((n >> 16) & 255) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, '0')}`
}

const pixels = (rows: string[], dy: number, on: string, fill: string) =>
  rows
    .flatMap((row, y) =>
      [...row].map((ch, x) =>
        on.includes(ch) ? `<rect x="${x * PX}" y="${(y + dy) * PX}" width="${PX + 0.15}" height="${PX + 0.15}" fill="${fill}"/>` : '',
      ),
    )
    .join('')

export const MODEL_COLOR: Record<string, string> = {
  Haiku: '#3fd69b',
  Sonnet: '#38c7f0',
  Opus: '#f0b72f',
  Fable: '#b48cff',
  Claude: '#d97757',
}

const d = (t: number, period: number) => `animation-delay:-${(((t % period) + period) % period).toFixed(2)}s`

const crab = (color: string, isDone: boolean, t: number) => {
  const legs = isDone
    ? `<g>${pixels(LEGS_A, 7, 'X', shade(color, 0.78))}</g>`
    : `<g class="la" style="${d(t, 0.6)}">${pixels(LEGS_A, 7, 'X', shade(color, 0.78))}</g><g class="lb" style="${d(t, 0.6)}">${pixels(LEGS_B, 7, 'X', shade(color, 0.78))}</g>`

  return `<g class="${isDone ? 'hop' : 'bob'}" style="${d(t, isDone ? 1.6 : 0.6)}">
${legs}
${pixels(BODY, 0, 'Xe', color)}
<rect x="${3 * PX}" y="0" width="${12 * PX}" height="${PX * 0.6}" fill="${shade(color, 1.3)}" opacity=".7"/>
<g class="blink" style="${d(t, 4.4)}">${pixels(BODY, 0, 'e', '#101820')}</g>
</g>`
}

const sparkle = (x: number, y: number, s: number, color: string, phase: number, t: number) =>
  `<path class="tw" style="${d(t + phase, 2.6)}" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${color}"/>`

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Una columna de dígitos que avanza sola: `period` segundos por vuelta, `n` dígitos.
const reel = (x: number, n: number, period: number, t: number) => {
  const LH = 17
  const digits = Array.from({ length: n + 1 }, (_, i) => `<text x="${x}" y="${14 + i * LH}" class="clk">${i % n}</text>`).join('')

  return `<g style="animation:r${n} ${period}s steps(${n}) infinite;${d(t, period)}">${digits}</g>`
}

export function panel(opts: { t: number; title: string; detail: string; rows: CrabRow[]; width: number }): { source: string; height: number } {
  const { t, title, detail, rows } = opts
  const W = opts.width
  const HEAD = 50
  const ROW = 30
  const H = HEAD + rows.length * ROW + (rows.length > 0 ? 4 : 0)
  const barX = 58
  const barW = W - barX - 8
  const mins = Math.floor(t / 600)
  const clockX = W - 56

  const helperRows = rows
    .map((r, i) => {
      const y = HEAD + i * ROW
      const color = MODEL_COLOR[r.model] ?? MODEL_COLOR.Claude!
      const k = Math.min(1, r.tokens / 60000)

      return `<g transform="translate(6 ${y})">
<g transform="translate(0 4)">${crab(color, r.isDone, t + i * 0.17)}</g>
<text x="${barX - 6}" y="12" class="t">${esc(r.what.slice(0, 52))}</text>
<text x="${barX - 6}" y="25" class="m"><tspan fill="${color}">${esc(r.model)}</tspan> · ${Math.round(r.tokens / 1000)} mil tokens${r.isDone ? ' · hecho' : ''}</text>
<rect x="${W - 132}" y="10" width="100" height="4" rx="2" fill="#ffffff" opacity=".08"/>
<rect x="${W - 132}" y="10" width="${Math.max(4, Math.round(100 * k))}" height="4" rx="2" fill="${color}"/>
${r.isDone ? sparkle(W - 18, 12, 5, '#ffe28a', i * 0.5, t) : ''}
</g>`
    })
    .join('')

  const source = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>
text{font-family:"Segoe UI",system-ui,-apple-system,sans-serif}
.h{font-size:14px;fill:#eaf6ff;font-weight:650}
.dt{font-size:12px;fill:#8fa9c0}
.t{font-size:12.5px;fill:#e6f4ff;font-weight:600}
.m{font-size:11px;fill:#8fa9c0}
.clk{font-size:14px;fill:#9ff0ff;font-weight:650;font-variant-numeric:tabular-nums}
.bob{animation:bob .6s steps(2) infinite}
.hop{animation:hop 1.6s cubic-bezier(.3,.7,.4,1) infinite}
.la{animation:la .6s steps(1) infinite}
.lb{animation:lb .6s steps(1) infinite}
.blink{transform-box:fill-box;transform-origin:center;animation:blink 4.4s infinite}
.tw{transform-box:fill-box;transform-origin:center;animation:tw 2.6s ease-in-out infinite}
.comet{animation:comet 2.4s cubic-bezier(.65,0,.35,1) infinite alternate}
@keyframes bob{0%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}
@keyframes hop{0%,55%,100%{transform:translateY(0)}28%{transform:translateY(-5px)}}
@keyframes la{0%{opacity:1}50%{opacity:0}}
@keyframes lb{0%{opacity:0}50%{opacity:1}}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
@keyframes tw{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:1;transform:scale(1) rotate(90deg)}}
@keyframes comet{0%{transform:translateX(0)}100%{transform:translateX(${barW - 140}px)}}
@keyframes r10{to{transform:translateY(-170px)}}
@keyframes r6{to{transform:translateY(-102px)}}
</style>
<defs>
<linearGradient id="cm" x1="0" x2="1"><stop offset="0" stop-color="#1fb6e0" stop-opacity="0"/><stop offset=".7" stop-color="#5fd8ff" stop-opacity=".9"/><stop offset="1" stop-color="#e6fbff"/></linearGradient>
<clipPath id="bar"><rect x="${barX}" y="32" width="${barW}" height="6" rx="3"/></clipPath>
<clipPath id="clk"><rect x="${clockX - 12}" y="1" width="52" height="18"/></clipPath>
</defs>
<g transform="translate(6 8)">${crab(MODEL_COLOR.Claude!, false, t)}</g>
<text x="${barX}" y="20" class="h">${esc(title)}<tspan class="dt" dx="8">${esc(detail)}</tspan></text>
<g clip-path="url(#clk)">
${mins > 0 ? `<text x="${clockX - 9}" y="14" class="clk">${mins}</text>` : ''}
${reel(clockX, 10, 600, t)}
<text x="${clockX + 9}" y="13" class="clk">:</text>
${reel(clockX + 14, 6, 60, t)}
${reel(clockX + 23, 10, 10, t)}
</g>
<g clip-path="url(#bar)">
<rect x="${barX}" y="32" width="${barW}" height="6" fill="#ffffff" opacity=".07"/>
<rect class="comet" x="${barX}" y="32" width="140" height="6" rx="3" fill="url(#cm)" style="${d(t, 4.8)}"/>
</g>
${sparkle(barX + barW * 0.3, 44, 3, '#9ff0ff', 0, t)}${sparkle(barX + barW * 0.72, 28, 3.5, '#ffe28a', 1.1, t)}
${helperRows}
</svg>`

  return { source, height: H }
}
