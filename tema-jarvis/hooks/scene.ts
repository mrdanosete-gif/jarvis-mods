// Fondo holográfico de JARVIS: rejilla que respira, reactor arco que gira,
// partículas que suben y un barrido de escáner. Todo vector y CSS.
// Con "reducir movimiento" se queda quieto en su sitio de reposo.

const W = 1600
const H = 1000

// Generador pseudoaleatorio con semilla: el dibujo es siempre el mismo.
let seed = 7
const rand = () => {
  seed = (seed * 16807) % 2147483647

  return (seed - 1) / 2147483646
}

const particles = Array.from({ length: 34 }, (_, i) => {
  const x = Math.round(rand() * W)
  const y = Math.round(300 + rand() * 700)
  const r = (0.8 + rand() * 2.2).toFixed(1)
  const dur = (14 + rand() * 18).toFixed(1)
  const delay = (-rand() * 30).toFixed(1)
  const hue = i % 7 === 0 ? '#ffc94d' : '#5fd8ff'

  return `<circle class="p" cx="${x}" cy="${y}" r="${r}" fill="${hue}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`
}).join('')

const gridLines = [
  ...Array.from({ length: 21 }, (_, i) => `<line x1="${i * 80}" y1="0" x2="${i * 80}" y2="${H}"/>`),
  ...Array.from({ length: 14 }, (_, i) => `<line x1="0" y1="${i * 80}" x2="${W}" y2="${i * 80}"/>`),
].join('')

// Marcas del anillo exterior del reactor.
const ticks = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2
  const r1 = 205
  const r2 = i % 4 === 0 ? 222 : 213
  const f = (n: number) => n.toFixed(1)

  return `<line x1="${f(Math.cos(a) * r1)}" y1="${f(Math.sin(a) * r1)}" x2="${f(Math.cos(a) * r2)}" y2="${f(Math.sin(a) * r2)}"/>`
}).join('')

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<style>
.grid{stroke:#5fd8ff;stroke-width:1;opacity:.05;animation:breathe 9s ease-in-out infinite}
.p{opacity:.0;animation-name:rise;animation-timing-function:linear;animation-iteration-count:infinite}
.spin{transform-box:view-box;transform-origin:0 0;animation:spin 60s linear infinite}
.spinr{transform-box:view-box;transform-origin:0 0;animation:spin 38s linear infinite reverse}
.core{animation:pulse 4.5s ease-in-out infinite}
.scan{animation:scan 11s cubic-bezier(.45,0,.55,1) infinite}
@keyframes breathe{0%,100%{opacity:.035}50%{opacity:.075}}
@keyframes rise{0%{transform:translateY(0);opacity:0}12%{opacity:.75}80%{opacity:.5}100%{transform:translateY(-520px);opacity:0}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:.55}50%{opacity:.95}}
@keyframes scan{0%{transform:translateY(-120px);opacity:0}10%{opacity:.5}90%{opacity:.5}100%{transform:translateY(${H + 120}px);opacity:0}}
</style>
<defs>
<radialGradient id="bg" cx="70%" cy="85%" r="95%"><stop offset="0" stop-color="#10243a"/><stop offset=".55" stop-color="#0a1420"/><stop offset="1" stop-color="#050b13"/></radialGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#9ff0ff" stop-opacity=".9"/><stop offset=".25" stop-color="#2fc4ef" stop-opacity=".45"/><stop offset="1" stop-color="#1fb6e0" stop-opacity="0"/></radialGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd8ff" stop-opacity="0"/><stop offset=".5" stop-color="#5fd8ff" stop-opacity=".22"/><stop offset="1" stop-color="#5fd8ff" stop-opacity="0"/></linearGradient>
</defs>
<!-- fondo -->
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<g class="grid">${gridLines}</g>
<!-- reactor arco -->
<g transform="translate(1390 835)">
<circle r="330" fill="url(#glow)" class="core"/>
<g class="spin" fill="none" stroke="#5fd8ff" stroke-opacity=".35" stroke-width="2">${ticks}</g>
<g class="spinr" fill="none" stroke="#5fd8ff" stroke-width="3" stroke-opacity=".4"><circle r="170" stroke-dasharray="60 18 8 18"/></g>
<g class="spin" fill="none" stroke="#ffc94d" stroke-width="2" stroke-opacity=".35"><circle r="132" stroke-dasharray="4 10"/></g>
<circle r="92" fill="none" stroke="#9ff0ff" stroke-width="6" stroke-opacity=".55" class="core"/>
<circle r="46" fill="#bff6ff" fill-opacity=".35" class="core"/>
</g>
<!-- particulas -->
<g>${particles}</g>
<!-- barrido -->
<rect class="scan" x="0" y="0" width="${W}" height="120" fill="url(#beam)"/>
</svg>`
