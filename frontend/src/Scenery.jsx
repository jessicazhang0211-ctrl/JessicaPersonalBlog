import { Spark } from './BlockArt'

export default function Scenery() {
  return (
    <div className="scenery" aria-hidden="true">
      <svg className="plane" viewBox="0 0 295 185" fill="none">
        <g filter="url(#pencil)">
          <path stroke="#986844" strokeDasharray="6 10" strokeWidth="2.7"
            d="M7 173Q82 169 109 107C131 53 58 102 109 127Q161 149 198 74" />
          <g stroke="#5e3a29" strokeLinejoin="round" strokeWidth="3.2">
            <path d="M164 37L279 6L247 92L218 67L199 82L200 53Z" fill="#fffdf5" />
            <path d="M199 82L200 53L279 6L215 63Z" fill="#ffd05b" />
            <path d="M199 82L215 63L221 69Z" fill="#ff9956" />
          </g>
          <Spark x="57" y="56" size={0.68} /><Spark x="39" y="75" size={0.36} color="#ff6637" />
        </g>
      </svg>
      <svg className="cloud" viewBox="0 0 233 155" fill="none">
        <g filter="url(#pencil)">
          <path d="M20 82C-10 61 25 34 48 52C40 2 122 -7 123 48C140 26 168 44 161 63C186 57 191 88 160 86Q80 90 20 82Z"
            fill="#fffdf7" stroke="#754537" strokeWidth="3.2" />
          <path d="M32 74l24 1m-34 -3h3" stroke="#a9d4e6" strokeWidth="5" />
          <Spark x="190" y="115" size={0.83} color="#ffad14" /><Spark x="216" y="92" size={0.42} color="#ff7842" />
        </g>
      </svg>
      <svg className="ground" viewBox="0 0 1500 72" preserveAspectRatio="none" fill="none">
        <g filter="url(#pencil)">
          <path d="M162 38Q726 15 1380 42Q710 71 162 38" fill="#e5cfa8" opacity=".52" />
          <path d="M25 36l48 -1m24 -1Q355 40 725 36T1390 36m20 0h47M233 47l181 -5m263 12l52 -1m364 -6l173 -1"
            stroke="#65432e" strokeWidth="3.3" />
          <path d="M470 51l40 -3m24 0h4m408 -2l80 5m17 0h26" stroke="#c39965" strokeWidth="4" />
        </g>
      </svg>
      <img className="block-cat" src="/picture/cat.png" alt="" draggable="false" />
      <svg className="sprout" viewBox="0 0 125 124" fill="none">
        <g stroke="#573928" strokeWidth="3.4" filter="url(#pencil)">
          <path d="M54 118Q68 73 53 37M59 99Q75 65 106 70Q94 100 59 99ZM60 91Q24 91 18 58Q51 54 60 91Z" fill="#80cf93" />
          <path d="M59 99l22 -16M60 91L37 73" />
          <g transform="translate(52 33)">
            {Array.from({ length: 6 }, (_, i) => <ellipse key={i} rx="11" ry="14" cy="-18" transform={`rotate(${i * 60})`} fill="#fffdf0" />)}
            <circle r="12" fill="#ffc123" />
          </g>
          <path d="M10 116l-6 -11m14 10l4 -17m63 18l3 -9m6 9l10 -8" stroke="#52946d" strokeWidth="5" />
        </g>
      </svg>
    </div>
  )
}
