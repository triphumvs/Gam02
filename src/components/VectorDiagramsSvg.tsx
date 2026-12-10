import type { VectorDiagramId } from '../game/visualRegistry';

export function renderVectorDiagramBody(id: VectorDiagramId) {
  switch (id) {
    case 'vis_solar_eclipse':
      return (
        <g>
          <rect width="300" height="200" fill="#070B19" />
          <circle cx="48" cy="36" r="1.8" fill="#E2E8F0" />
          <circle cx="248" cy="48" r="2" fill="#E2E8F0" />
          <circle cx="232" cy="158" r="1.5" fill="#CBD5E1" />
          <circle cx="62" cy="162" r="1.6" fill="#CBD5E1" />
          <circle cx="150" cy="100" r="64" fill="#F59E0B" fillOpacity="0.22" />
          <circle cx="150" cy="100" r="50" fill="#FBBF24" fillOpacity="0.55" />
          <circle cx="150" cy="100" r="44" fill="#FEF3C7" />
          <circle cx="150" cy="100" r="40" fill="#070B19" />
        </g>
      );
    case 'vis_crescent_moon':
      return (
        <g>
          <rect width="300" height="200" fill="#0B1228" />
          <circle cx="60" cy="42" r="2" fill="#FDE68A" />
          <circle cx="240" cy="56" r="2.2" fill="#FDE68A" />
          <circle cx="220" cy="154" r="1.8" fill="#E2E8F0" />
          <circle cx="84" cy="150" r="1.6" fill="#E2E8F0" />
          <circle cx="150" cy="100" r="56" fill="#FDE047" />
          <circle cx="128" cy="94" r="50" fill="#0B1228" />
        </g>
      );
    case 'vis_saturn':
      return (
        <g>
          <rect width="300" height="200" fill="#080E21" />
          <ellipse cx="150" cy="102" rx="108" ry="26" transform="rotate(-16 150 102)" fill="none" stroke="#FCD34D" strokeWidth="14" strokeOpacity="0.7" />
          <circle cx="150" cy="100" r="44" fill="#EAB308" />
          <path d="M107 90 H193 M108 106 H192 M115 120 H185" stroke="#B45309" strokeWidth="5" strokeOpacity="0.45" />
          <path
            d="M46 130 A108 26 -16 0 0 254 74"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </g>
      );
    case 'vis_dna_helix':
      return (
        <g>
          <rect width="300" height="200" fill="#0B152D" />
          {[55, 85, 115, 145, 175, 205, 235].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={idx % 2 === 0 ? 64 : 74}
              x2={x}
              y2={idx % 2 === 0 ? 136 : 126}
              stroke={idx % 2 === 0 ? '#F59E0B' : '#34D399'}
              strokeWidth="5"
              strokeLinecap="round"
            />
          ))}
          <path d="M35 60 Q75 140 115 100 T195 100 T265 140" fill="none" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
          <path d="M35 140 Q75 60 115 100 T195 100 T265 60" fill="none" stroke="#F472B6" strokeWidth="8" strokeLinecap="round" />
        </g>
      );
    case 'vis_atom_model':
      return (
        <g>
          <rect width="300" height="200" fill="#091229" />
          <ellipse cx="150" cy="100" rx="84" ry="30" fill="none" stroke="#38BDF8" strokeWidth="4" />
          <ellipse cx="150" cy="100" rx="84" ry="30" transform="rotate(60 150 100)" fill="none" stroke="#38BDF8" strokeWidth="4" />
          <ellipse cx="150" cy="100" rx="84" ry="30" transform="rotate(120 150 100)" fill="none" stroke="#38BDF8" strokeWidth="4" />
          <circle cx="150" cy="100" r="14" fill="#F59E0B" />
          <circle cx="234" cy="100" r="6" fill="#FDE047" />
          <circle cx="108" cy="172" r="6" fill="#FDE047" />
          <circle cx="108" cy="28" r="6" fill="#FDE047" />
        </g>
      );
    case 'vis_prism_rainbow':
      return (
        <g>
          <rect width="300" height="200" fill="#0A1022" />
          <line x1="12" y1="126" x2="112" y2="98" stroke="#FFFFFF" strokeWidth="6" />
          {[
            ['#EF4444', 70],
            ['#F97316', 84],
            ['#FACC15', 98],
            ['#22C55E', 112],
            ['#3B82F6', 126],
            ['#8B5CF6', 140],
          ].map(([col, y2]) => (
            <line key={col as string} x1="172" y1="98" x2="290" y2={y2 as number} stroke={col as string} strokeWidth="7" />
          ))}
          <polygon points="150,36 206,154 94,154" fill="#94A3B8" fillOpacity="0.28" stroke="#E2E8F0" strokeWidth="4" />
        </g>
      );
    case 'vis_radioactive':
      return (
        <g>
          <rect width="300" height="200" fill="#FACC15" />
          <circle cx="150" cy="100" r="16" fill="#111827" />
          {[0, 120, 240].map((deg) => (
            <path
              key={deg}
              d="M150 100 L150 32 A68 68 0 0 1 209 66 Z"
              transform={`rotate(${deg - 30} 150 100)`}
              fill="#111827"
            />
          ))}
          <circle cx="150" cy="100" r="24" fill="none" stroke="#FACC15" strokeWidth="7" />
        </g>
      );
    case 'vis_high_voltage':
      return (
        <g>
          <rect width="300" height="200" fill="#111827" />
          <polygon points="150,20 246,178 54,178" fill="#FACC15" stroke="#111827" strokeWidth="6" strokeLinejoin="round" />
          <polygon points="150,34 232,168 68,168" fill="#FACC15" stroke="#111827" strokeWidth="6" strokeLinejoin="round" />
          <path d="M162 62 L126 112 H152 L138 156 L176 102 H150 Z" fill="#111827" />
        </g>
      );
    case 'vis_hexagon':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <polygon
            points="150,28 212,64 212,136 150,172 88,136 88,64"
            fill="#F59E0B"
            fillOpacity="0.24"
            stroke="#FBBF24"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {[[150, 28], [212, 64], [212, 136], [150, 172], [88, 136], [88, 64]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="6" fill="#FEF3C7" />
          ))}
        </g>
      );
    case 'vis_octagon':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <polygon
            points="122,30 178,30 218,70 218,130 178,170 122,170 82,130 82,70"
            fill="#38BDF8"
            fillOpacity="0.24"
            stroke="#38BDF8"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'vis_right_triangle':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <polygon points="84,36 84,164 226,164" fill="#34D399" fillOpacity="0.22" stroke="#34D399" strokeWidth="6" strokeLinejoin="round" />
          <polyline points="84,140 108,140 108,164" fill="none" stroke="#FBBF24" strokeWidth="4" />
        </g>
      );
    case 'vis_venn_intersection':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <defs>
            <clipPath id="vennLeftClip">
              <circle cx="118" cy="100" r="62" />
            </clipPath>
          </defs>
          <circle cx="118" cy="100" r="62" fill="#38BDF8" fillOpacity="0.22" stroke="#38BDF8" strokeWidth="4" />
          <circle cx="182" cy="100" r="62" fill="#F472B6" fillOpacity="0.22" stroke="#F472B6" strokeWidth="4" />
          <circle cx="182" cy="100" r="62" fill="#FBBF24" fillOpacity="0.82" clipPath="url(#vennLeftClip)" />
          <text x="86" y="106" fill="#E2E8F0" fontSize="22" fontWeight="700">A</text>
          <text x="204" y="106" fill="#E2E8F0" fontSize="22" fontWeight="700">B</text>
        </g>
      );
    case 'vis_pi_symbol':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <text x="150" y="138" textAnchor="middle" fill="#FBBF24" fontSize="128" fontFamily="Georgia, serif" fontWeight="700">
            π
          </text>
        </g>
      );
    case 'vis_infinity':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <path
            d="M150 100 C122 50, 56 50, 56 100 C56 150, 122 150, 150 100 C178 50, 244 50, 244 100 C244 150, 178 150, 150 100 Z"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </g>
      );
    case 'vis_rgb_additive':
      return (
        <g>
          <rect width="300" height="200" fill="#050814" />
          <g style={{ mixBlendMode: 'screen' }}>
            <circle cx="150" cy="74" r="52" fill="#FF0000" />
            <circle cx="116" cy="126" r="52" fill="#00FF00" />
            <circle cx="184" cy="126" r="52" fill="#0000FF" />
          </g>
        </g>
      );
    case 'vis_yin_yang':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <circle cx="150" cy="100" r="74" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="4" />
          <path d="M150 26 A74 74 0 0 1 150 174 A37 37 0 0 1 150 100 A37 37 0 0 0 150 26 Z" fill="#111827" />
          <circle cx="150" cy="63" r="11" fill="#111827" />
          <circle cx="150" cy="137" r="11" fill="#FFFFFF" />
        </g>
      );
    case 'vis_wifi_icon':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <path d="M74 88 A104 104 0 0 1 226 88" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
          <path d="M100 116 A70 70 0 0 1 200 116" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
          <path d="M126 142 A36 36 0 0 1 174 142" fill="none" stroke="#38BDF8" strokeWidth="14" strokeLinecap="round" />
          <circle cx="150" cy="166" r="12" fill="#FBBF24" />
        </g>
      );
    case 'vis_bluetooth_icon':
      return (
        <g>
          <rect width="300" height="200" fill="#1D4ED8" />
          <path
            d="M112 68 L184 132 L148 166 V34 L184 68 L112 132"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="12"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </g>
      );
    case 'vis_power_symbol':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <path d="M114 60 A56 56 0 1 0 186 60" fill="none" stroke="#22C55E" strokeWidth="14" strokeLinecap="round" />
          <line x1="150" y1="34" x2="150" y2="100" stroke="#22C55E" strokeWidth="14" strokeLinecap="round" />
        </g>
      );
    case 'vis_and_gate':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <line x1="42" y1="74" x2="100" y2="74" stroke="#94A3B8" strokeWidth="6" />
          <line x1="42" y1="126" x2="100" y2="126" stroke="#94A3B8" strokeWidth="6" />
          <line x1="204" y1="100" x2="262" y2="100" stroke="#FBBF24" strokeWidth="6" />
          <path d="M100 50 H154 A50 50 0 0 1 154 150 H100 Z" fill="#1E293B" stroke="#38BDF8" strokeWidth="6" />
        </g>
      );
    case 'vis_or_gate':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <line x1="42" y1="74" x2="112" y2="74" stroke="#94A3B8" strokeWidth="6" />
          <line x1="42" y1="126" x2="112" y2="126" stroke="#94A3B8" strokeWidth="6" />
          <line x1="210" y1="100" x2="262" y2="100" stroke="#FBBF24" strokeWidth="6" />
          <path d="M96 50 Q126 100 96 150 H144 Q188 148 212 100 Q188 52 144 50 Z" fill="#1E293B" stroke="#A78BFA" strokeWidth="6" />
        </g>
      );
    case 'vis_stop_sign':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <polygon
            points="120,24 180,24 222,66 222,134 180,176 120,176 78,134 78,66"
            fill="#DC2626"
            stroke="#FFFFFF"
            strokeWidth="7"
          />
          <rect x="108" y="92" width="84" height="16" rx="4" fill="#FFFFFF" />
        </g>
      );
    case 'vis_no_entry_sign':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <circle cx="150" cy="100" r="74" fill="#DC2626" stroke="#FFFFFF" strokeWidth="6" />
          <rect x="96" y="86" width="108" height="28" rx="4" fill="#FFFFFF" />
        </g>
      );
    case 'vis_olympic_rings':
      return (
        <g>
          <rect width="300" height="200" fill="#FFFFFF" />
          <circle cx="84" cy="84" r="32" fill="none" stroke="#0081C8" strokeWidth="8" />
          <circle cx="150" cy="84" r="32" fill="none" stroke="#000000" strokeWidth="8" />
          <circle cx="216" cy="84" r="32" fill="none" stroke="#EE334E" strokeWidth="8" />
          <circle cx="117" cy="116" r="32" fill="none" stroke="#FCB131" strokeWidth="8" />
          <circle cx="183" cy="116" r="32" fill="none" stroke="#00A651" strokeWidth="8" />
        </g>
      );
    case 'vis_chess_knight':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <path
            d="M104 168 H196 V152 H184 L178 122 C192 94, 186 58, 152 44 L144 30 L132 46 C112 56, 98 78, 96 98 L112 108 L134 94 C136 108, 122 126, 114 152 H104 Z"
            fill="#FAF8F2"
            stroke="#F59E0B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="128" cy="70" r="5" fill="#0E1730" />
        </g>
      );
    case 'vis_chess_rook':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <path
            d="M98 168 H202 V152 H188 L180 78 H194 V40 H174 V56 H160 V40 H140 V56 H126 V40 H106 V78 H120 L112 152 H98 Z"
            fill="#FAF8F2"
            stroke="#F59E0B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'vis_basketball_court':
      return (
        <g>
          <rect width="300" height="200" fill="#B45309" />
          <rect x="20" y="20" width="260" height="160" fill="#D97706" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="150" y1="20" x2="150" y2="180" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="150" cy="100" r="24" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="20" y="72" width="52" height="56" fill="#92400E" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="228" y="72" width="52" height="56" fill="#92400E" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M20 44 A60 56 0 0 1 20 156" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M280 44 A60 56 0 0 0 280 156" fill="none" stroke="#FFFFFF" strokeWidth="3" />
        </g>
      );
    case 'vis_football_pitch':
      return (
        <g>
          <rect width="300" height="200" fill="#166534" />
          <rect x="20" y="20" width="260" height="160" fill="#15803D" stroke="#FFFFFF" strokeWidth="4" />
          <line x1="150" y1="20" x2="150" y2="180" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="150" cy="100" r="26" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="150" cy="100" r="4" fill="#FFFFFF" />
          <rect x="20" y="54" width="44" height="92" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="236" y="54" width="44" height="92" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="20" y="78" width="16" height="44" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="264" y="78" width="16" height="44" fill="none" stroke="#FFFFFF" strokeWidth="3" />
        </g>
      );
    case 'vis_red_cross':
      return (
        <g>
          <rect width="300" height="200" fill="#FFFFFF" />
          <rect x="128" y="34" width="44" height="132" fill="#DC2626" />
          <rect x="84" y="78" width="132" height="44" fill="#DC2626" />
        </g>
      );
    case 'vis_ecg_wave':
      return (
        <g>
          <rect width="300" height="200" fill="#06121C" />
          <path
            d="M16 112 H76 L92 94 L106 112 H126 L138 134 L152 36 L168 158 L182 112 H204 L222 88 L240 112 H284"
            fill="none"
            stroke="#22C55E"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'vis_recycle':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          <g stroke="#22C55E" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M114 70 L150 32 L184 70" />
            <path d="M196 92 L222 146 L176 146" />
            <path d="M132 146 L78 146 L102 98" />
          </g>
          <polygon points="184,70 162,68 180,46" fill="#22C55E" />
          <polygon points="176,146 196,132 196,160" fill="#22C55E" />
          <polygon points="102,98 84,112 114,116" fill="#22C55E" />
        </g>
      );
    case 'vis_treble_clef':
      return (
        <g>
          <rect width="300" height="200" fill="#0E1730" />
          {[56, 78, 100, 122, 144].map((y) => (
            <line key={y} x1="36" y1={y} x2="264" y2={y} stroke="#475569" strokeWidth="2.5" />
          ))}
          <text x="150" y="148" textAnchor="middle" fill="#FBBF24" fontSize="138" fontFamily="serif">
            𝄞
          </text>
        </g>
      );
  }
}
