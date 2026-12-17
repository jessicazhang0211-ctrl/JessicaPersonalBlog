const ink = '#502e20'
const cream = '#fff8df'
const paints = {
  red: ['#ff704c', '#db4227', '#ff9c68'],
  pink: ['#ffa6a9', '#df686f', '#ffcab7'],
  yellow: ['#ffc338', '#e4851d', '#ffe584'],
  blue: ['#7eb9ed', '#4b80c2', '#addeff'],
  green: ['#70c9a1', '#34946f', '#a2e5ba'],
}

// Hand-lettered digits keep their shape even without a web font.
const digits = [
  'M13 2C-1 1 -3 36 10 36C25 36 26 2 13 2Z',
  'M3 12L14 2Q12 19 12 35M4 36L21 35',
  'M2 10C6 -2 25 -1 21 12Q19 20 2 35L23 34',
  'M3 6C17 -5 32 7 11 17C31 14 22 43 2 33',
  'M13 2L1 24L24 23M18 10L17 36',
  'M22 2L6 3L3 18C28 5 27 43 2 34',
  'M19 2C3 6 -6 34 11 36C26 38 28 7 4 20',
  'M1 4L24 2Q12 20 9 36',
  'M12 17C-17 37 29 45 22 25C18 16 -4 11 7 4C21 -5 28 11 12 17Z',
  'M20 17C-4 33 -3 0 13 2C27 3 24 28 5 36',
]

export function PencilFilter() {
  return (
    <svg className="pencil-filter" aria-hidden="true" width="0" height="0">
      <filter id="pencil">
        <feTurbulence type="fractalNoise" baseFrequency=".31" numOctaves="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}

export function ProjectTitle() {
  return (
    <svg className="project-title" viewBox="0 0 503 117" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g filter="url(#pencil)">
        <path stroke="#ffbf18" strokeWidth="6" d="M170 100Q270 83 451 89Q338 91 334 96Q401 92 465 96" />
        <g stroke={ink} strokeWidth="12" transform="rotate(-5 92 54)">
          <path d="M21 74Q29 46 35 14Q45 35 51 62Q63 37 79 14Q76 52 80 77" />
          <path d="M98 39C88 96 125 63 129 40C124 85 116 120 92 100Q81 86 125 76" />
        </g>
        <g stroke="#f65b2c" strokeWidth="11.5">
          <path d="M174 78L178 19M166 25C237 -12 239 52 178 54" />
          <path d="M221 75L225 41L224 58Q240 29 252 43" />
          <path d="M275 38C257 33 243 79 269 74C292 71 291 32 270 43" />
          <path d="M306 39Q303 104 284 106Q274 106 273 99M309 16L308 19" />
          <path d="M326 59C369 53 350 24 331 43C310 67 334 85 354 65" />
          <path d="M389 41C374 25 348 76 377 72Q385 71 392 65" />
          <path d="M415 19C407 61 401 85 425 66M398 41L431 36" />
          <path d="M464 37C456 28 422 49 450 54C480 60 446 81 434 70" />
        </g>
        <path stroke="#ffae15" strokeWidth="5" d="M470 19L481 7M479 30L495 25M15 34L6 28" />
      </g>
    </svg>
  )
}

export function Spark({ x, y, size = 1, color = '#ffae12' }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${size})`} fill={color} stroke="none"
      d="M-2 -17Q0 -23 2 -16L4 -5Q5 -3 16 -2Q23 0 16 2L5 4Q3 6 2 16Q0 22 -2 16L-4 5Q-4 4 -16 2Q-22 0 -16 -2Q-4 -3 -4 -5Z" />
  )
}

function BlockFace({ w, h, shape, color }) {
  const [front, side, top] = paints[color]
  const bottom = `Q${w * 0.56} ${h - 1.8} 3 ${h}Q-1 ${h} 0 ${h - 6}`
  const upperEdge = `M0 6Q0 0 5 0Q${w * 0.53} 1.8 ${w - 5} 0Q${w} 0 ${w} 5`
  let face = `${upperEdge}L${w} ${h - 4}Q${w} ${h} ${w - 4} ${h}${bottom}Z`
  let shine = `M9 11L${w * 0.29} 10M${w * 0.29 + 6} 10L${w * 0.29 + 10} 10`
  let depth = `M${w - 4} 0l11 -6q4 0 4 4l-1 ${h - 9}q0 5 -3 6l-10 5Z`
  if (shape === 'roof') {
    face = `M0 ${h - 6}Q${w * 0.25} ${h * 0.4} ${w / 2 - 3} 2Q${w / 2} -2 ${w / 2 + 3} 2L${w} ${h - 5}Q${w + 2} ${h} ${w - 3} ${h}${bottom}Z`
    depth = `M${w / 2} 1l9 -6q3 -2 6 2Q${w * 0.8} ${h * 0.49} ${w + 9} ${h - 11}q3 4 -1 6l-10 5Z`
    shine = `M${w / 2 - 25} 48l15 -21m4 -6l2 -3`
  } else if (shape === 'dome') {
    face = `M0 ${h - 6}C1 ${-h * 0.33} ${w - 4} ${-h * 0.35} ${w} ${h - 6}Q${w} ${h} ${w - 4} ${h}${bottom}Z`
    depth = `M${w * 0.33} 4Q${w + 5} -37 ${w + 10} ${h - 11}q0 5 -11 10Z`
    shine = 'M18 42Q25 25 44 17M51 14l4 -1'
  } else if (shape === 'arch') {
    face = `${upperEdge}L${w} ${h - 5}Q${w} ${h} ${w - 6} ${h}l-46 -1q-5 0 -5 -6C${w - 56} 36 55 36 57 ${h - 6}q0 6 -6 6H5Q0 ${h} 0 ${h - 5}Z`
  }

  return (
    <g stroke={ink} strokeWidth="3.2" strokeLinejoin="round">
      {shape !== 'roof' && shape !== 'dome' && <path d={`M1 3l11 -8Q${w / 2} -4 ${w + 7} -6L${w - 2} 6Z`} fill={top} />}
      {shape === 'arch' && <path d={`M53 ${h}l15 -8Q65 64 116 57L51 45Z`} fill={side} />}
      <path d={depth} fill={side} />
      <path d={face} fill={front} />
      <path d={shine} stroke={cream} opacity=".8" strokeWidth="4" />
      {shape !== 'arch' && <path stroke={side} strokeWidth="3" opacity=".65"
        d={`M10 ${h - 6}q${w / 2} -2 ${w - 19} 0m-22 -3l17 -2`} />}
      {Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M${w - 35 + i * 5} ${h - 7}l4 -${5 + (i * 3) % 7}`} strokeWidth="1.6" opacity=".4" />
      ))}
    </g>
  )
}

function Motif({ shape, motif, w, h }) {
  const cx = w / 2
  const cy = h / 2
  if (motif === 'flag') return (
    <g transform={`translate(${cx} 0)`} stroke={ink} strokeWidth="3.8">
      <path d="M0 -1L-2 -63" />
      <path d="M-2 -60Q17 -65 48 -47L-1 -32Z" fill="#ffc323" />
      <path d="M-55 -16l-12 -15M-38 -26l-4 -13M73 -8l14 -14" stroke="#ff9d00" strokeWidth="5.5" />
    </g>
  )
  if (motif === 'rays') return (
    <path stroke={cream} strokeWidth="4.4" d={`M20 ${h - 20}l10 -4m-3 -10l7 4M${w - 20} ${h - 20}l-10 -4m4 -10l-7 4`} />
  )
  if (motif === 'dots') {
    const y = shape === 'arch' ? 30 : 19
    return [17, w - 17].map(x => <g key={x} fill={cream}>
      <circle cx={x} cy={y} r="4.5" /><circle cx={x} cy={h - y} r="4" />
    </g>)
  }
  if (motif === 'waves' || motif === 'stripes') {
    const lines = motif === 'waves' ? 'M-36 0q9 -14 18 0t19 0t18 0t17 0' : 'M-26 10l14 -22m10 23l14 -22m3 23l14 -23'
    return (shape === 'bar' ? [[57, cy], [w - 57, cy]] : [[cx, 18], [cx, h - 21]]).map(([x, y]) =>
      <path key={x + y} transform={`translate(${x} ${y})`} d={lines} stroke={cream} strokeWidth="6" />)
  }
  if (motif === 'stars') return (
    <>
      <Spark x={53} y={cy} color={cream} size={1.1} /><Spark x={79} y={cy - 11} color={cream} size={0.48} />
      <Spark x={w - 46} y={cy - 5} color={cream} size={1.05} /><Spark x={w - 74} y={cy + 9} color={cream} size={0.52} />
    </>
  )
  if (motif === 'flower') return (
    <g transform={`translate(${cx} 32)`}>
      {Array.from({ length: 7 }, (_, i) => <ellipse key={i} rx="8" ry="14" cy="-13" transform={`rotate(${i * 51.4})`} fill={cream} />)}
      <circle r="10" fill="#ffb415" stroke={ink} strokeWidth="2.5" />
    </g>
  )
  if (motif === 'planet') return (
    <g transform={`translate(${cx} 36) rotate(-21)`} stroke={ink} strokeWidth="3">
      <circle r="22" fill="#ff8966" />
      <path d="M-21 -7C-80 5 82 9 22 -7Q23 -2 21 3C18 18 -18 16 -22 2Z" fill={cream} />
      <Spark x={-36} y={-20} size=".5" color={cream} /><Spark x={32} y={20} size=".36" color={cream} />
    </g>
  )
  return (
    <g transform={`translate(${cx} 29)`} stroke={ink} strokeWidth="3.2">
      <circle r="20" fill={cream} />
      <path d="M-7 -5v5M6 -5v5M-6 6q6 7 12 -1" />
      <path d="M-29 4l-9 2m13 -20l-6 -5m57 4l5 -6m-1 24l8 1" />
    </g>
  )
}

export default function BlockArt({ project }) {
  const { id, shape, motif, color, w, h } = project
  const numberY = { roof: 0.7, dome: 0.62, arch: 0.24, bar: 0.5 }[shape] ?? (['dots', 'waves'].includes(motif) ? 0.5 : 0.705)
  const scale = shape === 'arch' ? 0.93 : 1.12
  return (
    <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g transform="translate(0 6)" filter="url(#pencil)">
        <BlockFace w={w - 10} h={h - 6} shape={shape} color={color} />
        <Motif w={w - 10} h={h - 6} shape={shape} motif={motif} />
        <g transform={`translate(${(w - 10) / 2} ${(h - 6) * numberY}) rotate(-3) scale(${scale}) translate(-27 -19)`}
          stroke={ink} strokeWidth="5.6">
          <g className={id === '10' || id === '11' ? 'beam-number' : undefined}>
            <path d={digits[id[0]]} />
            <path transform="translate(30 0) rotate(3 10 18)" d={digits[id[1]]} />
          </g>
        </g>
      </g>
    </svg>
  )
}
