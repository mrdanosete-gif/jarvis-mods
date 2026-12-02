// Icono de Reflect: tres destellos que titilan, dorado y cian.
const star = (x: number, y: number, s: number, c: string, d: number) =>
  `<path style="animation-delay:${d}s;transform-origin:${x}px ${y}px" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${c}"/>`

export const ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30"><style>path{transform-box:fill-box;animation:tw 2.2s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.25;transform:scale(.55) rotate(0)}50%{opacity:1;transform:scale(1) rotate(90deg)}}</style>${star(13, 15, 10, '#ffd36b', 0)}${star(24, 7, 5, '#5fd8ff', -0.7)}${star(24, 23, 4, '#b48cff', -1.4)}</svg>`
