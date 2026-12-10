import type { ExtraFlagId } from '../game/visualRegistry';

function Star({ cx, cy, r, fill, points = 5 }: { cx: number; cy: number; r: number; fill: string; points?: number }) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.4;
    pts.push(`${(cx + Math.cos(angle) * rad).toFixed(1)},${(cy + Math.sin(angle) * rad).toFixed(1)}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} />;
}

/** Simple equal or weighted horizontal stripe flags */
const H_STRIPE_FLAGS: Partial<Record<ExtraFlagId, Array<[string, number]>>> = {
  indonesia: [['#CE1126', 1], ['#FFFFFF', 1]],
  poland: [['#FFFFFF', 1], ['#DC143C', 1]],
  ukraine: [['#0057B7', 1], ['#FFD700', 1]],
  netherlands: [['#AE1C28', 1], ['#FFFFFF', 1], ['#21468B', 1]],
  russia: [['#FFFFFF', 1], ['#0039A6', 1], ['#D52B1E', 1]],
  austria: [['#ED2939', 1], ['#FFFFFF', 1], ['#ED2939', 1]],
  hungary: [['#CD2A3E', 1], ['#FFFFFF', 1], ['#436F4D', 1]],
  bulgaria: [['#FFFFFF', 1], ['#00966E', 1], ['#D62612', 1]],
  estonia: [['#0072CE', 1], ['#000000', 1], ['#FFFFFF', 1]],
  lithuania: [['#FDB913', 1], ['#006A44', 1], ['#C1272D', 1]],
  latvia: [['#9E3039', 2], ['#FFFFFF', 1], ['#9E3039', 2]],
  luxembourg: [['#ED2939', 1], ['#FFFFFF', 1], ['#00A1DE', 1]],
  colombia: [['#FCD116', 2], ['#003893', 1], ['#CE1126', 1]],
  armenia: [['#D90012', 1], ['#0033A0', 1], ['#F2A800', 1]],
  yemen: [['#CE1126', 1], ['#FFFFFF', 1], ['#000000', 1]],
  sierra_leone: [['#1EB53A', 1], ['#FFFFFF', 1], ['#0072C6', 1]],
  gabon: [['#009E60', 1], ['#FCD116', 1], ['#3A75C4', 1]],
  bolivia: [['#D52B1E', 1], ['#F9E300', 1], ['#007934', 1]],
  costa_rica: [['#002B7F', 1], ['#FFFFFF', 1], ['#CE1126', 2], ['#FFFFFF', 1], ['#002B7F', 1]],
  botswana: [['#75AADB', 9], ['#FFFFFF', 1.5], ['#000000', 4], ['#FFFFFF', 1.5], ['#75AADB', 9]],
  mauritius: [['#EA2839', 1], ['#1A206D', 1], ['#FFD500', 1], ['#00A551', 1]],
  gambia: [['#CE1126', 6], ['#FFFFFF', 1], ['#0C1C8C', 4], ['#FFFFFF', 1], ['#3A7728', 6]],
};

/** Simple equal vertical stripe flags */
const V_STRIPE_FLAGS: Partial<Record<ExtraFlagId, string[]>> = {
  belgium: ['#000000', '#FDDA24', '#EF3340'],
  ireland: ['#169B62', '#FFFFFF', '#FF883E'],
  ivory_coast: ['#F77F00', '#FFFFFF', '#009E60'],
  romania: ['#002B7F', '#FCD116', '#CE1126'],
  nigeria: ['#008751', '#FFFFFF', '#008751'],
  peru: ['#D91023', '#FFFFFF', '#D91023'],
  guinea: ['#CE1126', '#FCD116', '#009460'],
  mali: ['#14B53A', '#FCD116', '#CE1126'],
};

export function renderExtraFlagBody(flagId: ExtraFlagId) {
  const hStripes = H_STRIPE_FLAGS[flagId];
  if (hStripes) {
    const total = hStripes.reduce((s, [, w]) => s + w, 0);
    let y = 0;
    return (
      <g>
        {hStripes.map(([color, weight], idx) => {
          const h = (200 * weight) / total;
          const el = <rect key={idx} x="0" y={y} width="300" height={h + 0.5} fill={color} />;
          y += h;
          return el;
        })}
      </g>
    );
  }

  const vStripes = V_STRIPE_FLAGS[flagId];
  if (vStripes) {
    const w = 300 / vStripes.length;
    return (
      <g>
        {vStripes.map((color, idx) => (
          <rect key={idx} x={idx * w} y="0" width={w + 0.5} height="200" fill={color} />
        ))}
      </g>
    );
  }

  switch (flagId) {
    case 'cameroon':
      return (
        <g>
          <rect x="0" y="0" width="100" height="200" fill="#007A5E" />
          <rect x="100" y="0" width="100" height="200" fill="#CE1126" />
          <rect x="200" y="0" width="100" height="200" fill="#FCD116" />
          <Star cx={150} cy={100} r={26} fill="#FCD116" />
        </g>
      );
    case 'senegal':
      return (
        <g>
          <rect x="0" y="0" width="100" height="200" fill="#00853F" />
          <rect x="100" y="0" width="100" height="200" fill="#FDEF42" />
          <rect x="200" y="0" width="100" height="200" fill="#E31B23" />
          <Star cx={150} cy={100} r={26} fill="#00853F" />
        </g>
      );
    case 'denmark':
      return (
        <g>
          <rect width="300" height="200" fill="#C8102E" />
          <rect x="86" y="0" width="32" height="200" fill="#FFFFFF" />
          <rect x="0" y="84" width="300" height="32" fill="#FFFFFF" />
        </g>
      );
    case 'finland':
      return (
        <g>
          <rect width="300" height="200" fill="#FFFFFF" />
          <rect x="84" y="0" width="44" height="200" fill="#003580" />
          <rect x="0" y="78" width="300" height="44" fill="#003580" />
        </g>
      );
    case 'iceland':
      return (
        <g>
          <rect width="300" height="200" fill="#02529C" />
          <rect x="80" y="0" width="50" height="200" fill="#FFFFFF" />
          <rect x="0" y="75" width="300" height="50" fill="#FFFFFF" />
          <rect x="92" y="0" width="26" height="200" fill="#DC1E35" />
          <rect x="0" y="87" width="300" height="26" fill="#DC1E35" />
        </g>
      );
    case 'england':
      return (
        <g>
          <rect width="300" height="200" fill="#FFFFFF" />
          <rect x="132" y="0" width="36" height="200" fill="#CE1124" />
          <rect x="0" y="82" width="300" height="36" fill="#CE1124" />
        </g>
      );
    case 'scotland':
      return (
        <g>
          <rect width="300" height="200" fill="#005EB8" />
          <path d="M0 0 L300 200 M300 0 L0 200" stroke="#FFFFFF" strokeWidth="36" />
        </g>
      );
    case 'jamaica':
      return (
        <g>
          <rect width="300" height="200" fill="#009B3A" />
          <polygon points="0,0 150,100 0,200" fill="#000000" />
          <polygon points="300,0 150,100 300,200" fill="#000000" />
          <path d="M0 0 L300 200 M300 0 L0 200" stroke="#FED100" strokeWidth="28" />
        </g>
      );
    case 'laos':
      return (
        <g>
          <rect x="0" y="0" width="300" height="50" fill="#CE1126" />
          <rect x="0" y="50" width="300" height="100" fill="#002868" />
          <rect x="0" y="150" width="300" height="50" fill="#CE1126" />
          <circle cx="150" cy="100" r="38" fill="#FFFFFF" />
        </g>
      );
    case 'bangladesh':
      return (
        <g>
          <rect width="300" height="200" fill="#006A4E" />
          <circle cx="132" cy="100" r="56" fill="#F42A41" />
        </g>
      );
    case 'palau':
      return (
        <g>
          <rect width="300" height="200" fill="#4AADD6" />
          <circle cx="130" cy="100" r="56" fill="#FFDE00" />
        </g>
      );
    case 'singapore':
      return (
        <g>
          <rect x="0" y="0" width="300" height="100" fill="#EF3340" />
          <rect x="0" y="100" width="300" height="100" fill="#FFFFFF" />
          <circle cx="68" cy="50" r="32" fill="#FFFFFF" />
          <circle cx="80" cy="50" r="28" fill="#EF3340" />
          <Star cx={102} cy={32} r={8} fill="#FFFFFF" />
          <Star cx={120} cy={46} r={8} fill="#FFFFFF" />
          <Star cx={112} cy={66} r={8} fill="#FFFFFF" />
          <Star cx={92} cy={66} r={8} fill="#FFFFFF" />
          <Star cx={84} cy={46} r={8} fill="#FFFFFF" />
        </g>
      );
    case 'malaysia':
      return (
        <g>
          {Array.from({ length: 14 }).map((_, i) => (
            <rect key={i} x="0" y={(200 / 14) * i} width="300" height={200 / 14 + 0.4} fill={i % 2 === 0 ? '#CC0001' : '#FFFFFF'} />
          ))}
          <rect x="0" y="0" width="146" height={(200 / 14) * 8} fill="#010066" />
          <circle cx="58" cy="57" r="34" fill="#FFCC00" />
          <circle cx="69" cy="57" r="29" fill="#010066" />
          <Star cx={102} cy={57} r={24} fill="#FFCC00" points={14} />
        </g>
      );
    case 'usa':
      return (
        <g>
          {Array.from({ length: 13 }).map((_, i) => (
            <rect key={i} x="0" y={(200 / 13) * i} width="300" height={200 / 13 + 0.4} fill={i % 2 === 0 ? '#B22234' : '#FFFFFF'} />
          ))}
          <rect x="0" y="0" width="128" height={(200 / 13) * 7} fill="#3C3B6E" />
          {Array.from({ length: 5 }).map((_, row) =>
            Array.from({ length: 6 }).map((__, col) => (
              <circle key={`${row}-${col}`} cx={14 + col * 20} cy={14 + row * 20} r="4.2" fill="#FFFFFF" />
            ))
          )}
        </g>
      );
    case 'chile':
      return (
        <g>
          <rect x="0" y="0" width="300" height="100" fill="#FFFFFF" />
          <rect x="0" y="100" width="300" height="100" fill="#D52B1E" />
          <rect x="0" y="0" width="100" height="100" fill="#0039A6" />
          <Star cx={50} cy={50} r={26} fill="#FFFFFF" />
        </g>
      );
    case 'taiwan':
      return (
        <g>
          <rect width="300" height="200" fill="#FE0000" />
          <rect x="0" y="0" width="150" height="100" fill="#000095" />
          <Star cx={75} cy={50} r={32} fill="#FFFFFF" points={12} />
          <circle cx="75" cy="50" r="18" fill="#000095" />
          <circle cx="75" cy="50" r="15" fill="#FFFFFF" />
        </g>
      );
    case 'myanmar':
      return (
        <g>
          <rect x="0" y="0" width="300" height="66.7" fill="#FECB00" />
          <rect x="0" y="66.7" width="300" height="66.6" fill="#34B233" />
          <rect x="0" y="133.3" width="300" height="66.7" fill="#EA2839" />
          <Star cx={150} cy={104} r={56} fill="#FFFFFF" />
        </g>
      );
    case 'somalia':
      return (
        <g>
          <rect width="300" height="200" fill="#4189DD" />
          <Star cx={150} cy={100} r={46} fill="#FFFFFF" />
        </g>
      );
    case 'morocco':
      return (
        <g>
          <rect width="300" height="200" fill="#C1272D" />
          <polygon
            points="150,56 176,138 108,88 192,88 124,138"
            fill="none"
            stroke="#006233"
            strokeWidth="8"
            strokeLinejoin="round"
          />
        </g>
      );
    case 'pakistan':
      return (
        <g>
          <rect x="0" y="0" width="75" height="200" fill="#FFFFFF" />
          <rect x="75" y="0" width="225" height="200" fill="#01411C" />
          <circle cx="188" cy="100" r="48" fill="#FFFFFF" />
          <circle cx="202" cy="90" r="42" fill="#01411C" />
          <Star cx={216} cy={78} r={16} fill="#FFFFFF" />
        </g>
      );
    case 'algeria':
      return (
        <g>
          <rect x="0" y="0" width="150" height="200" fill="#006233" />
          <rect x="150" y="0" width="150" height="200" fill="#FFFFFF" />
          <circle cx="150" cy="100" r="46" fill="#D21034" />
          <circle cx="164" cy="100" r="37" fill="#FFFFFF" />
          <path d="M150 63 A37 37 0 0 0 150 137 Z" fill="#006233" />
          <Star cx={176} cy={100} r={18} fill="#D21034" />
        </g>
      );
    case 'tunisia':
      return (
        <g>
          <rect width="300" height="200" fill="#E70013" />
          <circle cx="150" cy="100" r="52" fill="#FFFFFF" />
          <circle cx="150" cy="100" r="34" fill="#E70013" />
          <circle cx="160" cy="100" r="27" fill="#FFFFFF" />
          <Star cx={166} cy={100} r={15} fill="#E70013" />
        </g>
      );
    case 'israel':
      return (
        <g>
          <rect width="300" height="200" fill="#FFFFFF" />
          <rect x="0" y="20" width="300" height="24" fill="#0038B8" />
          <rect x="0" y="156" width="300" height="24" fill="#0038B8" />
          <polygon points="150,62 184,120 116,120" fill="none" stroke="#0038B8" strokeWidth="6" />
          <polygon points="150,138 184,80 116,80" fill="none" stroke="#0038B8" strokeWidth="6" />
        </g>
      );
    case 'czechia':
      return (
        <g>
          <rect x="0" y="0" width="300" height="100" fill="#FFFFFF" />
          <rect x="0" y="100" width="300" height="100" fill="#D7141A" />
          <polygon points="0,0 145,100 0,200" fill="#11457E" />
        </g>
      );
    case 'philippines':
      return (
        <g>
          <rect x="0" y="0" width="300" height="100" fill="#0038A8" />
          <rect x="0" y="100" width="300" height="100" fill="#CE1126" />
          <polygon points="0,0 140,100 0,200" fill="#FFFFFF" />
          <circle cx="54" cy="100" r="18" fill="#FCD116" />
          <Star cx={54} cy={100} r={30} fill="#FCD116" points={8} />
          <Star cx={22} cy={32} r={9} fill="#FCD116" />
          <Star cx={22} cy={168} r={9} fill="#FCD116" />
          <Star cx={112} cy={100} r={9} fill="#FCD116" />
        </g>
      );
    case 'cuba':
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="0" y={i * 40} width="300" height="40.5" fill={i % 2 === 0 ? '#002A8F' : '#FFFFFF'} />
          ))}
          <polygon points="0,0 135,100 0,200" fill="#CF142B" />
          <Star cx={46} cy={100} r={24} fill="#FFFFFF" />
        </g>
      );
    case 'bahamas':
      return (
        <g>
          <rect x="0" y="0" width="300" height="66.7" fill="#00778B" />
          <rect x="0" y="66.7" width="300" height="66.6" fill="#FFC72C" />
          <rect x="0" y="133.3" width="300" height="66.7" fill="#00778B" />
          <polygon points="0,0 132,100 0,200" fill="#000000" />
        </g>
      );
    case 'uae':
      return (
        <g>
          <rect x="75" y="0" width="225" height="66.7" fill="#00732F" />
          <rect x="75" y="66.7" width="225" height="66.6" fill="#FFFFFF" />
          <rect x="75" y="133.3" width="225" height="66.7" fill="#000000" />
          <rect x="0" y="0" width="75" height="200" fill="#FF0000" />
        </g>
      );
    case 'kuwait':
      return (
        <g>
          <rect x="0" y="0" width="300" height="66.7" fill="#007A3D" />
          <rect x="0" y="66.7" width="300" height="66.6" fill="#FFFFFF" />
          <rect x="0" y="133.3" width="300" height="66.7" fill="#CE1126" />
          <polygon points="0,0 82,66.7 82,133.3 0,200" fill="#000000" />
        </g>
      );
    case 'south_africa':
      return (
        <g>
          <rect x="0" y="0" width="300" height="100" fill="#DE3831" />
          <rect x="0" y="100" width="300" height="100" fill="#002395" />
          <path d="M0 0 L132 100 L0 200 M120 100 H300" stroke="#FFFFFF" strokeWidth="56" fill="none" />
          <path d="M0 0 L132 100 L0 200 M120 100 H300" stroke="#007A4D" strokeWidth="36" fill="none" />
          <polygon points="0,24 102,100 0,176" fill="#FFB612" />
          <polygon points="0,42 78,100 0,158" fill="#000000" />
        </g>
      );
    case 'tanzania':
      return (
        <g>
          <polygon points="0,0 300,0 0,200" fill="#1EB53A" />
          <polygon points="300,0 300,200 0,200" fill="#00A3DD" />
          <path d="M-20 215 L320 -15" stroke="#FCD116" strokeWidth="62" />
          <path d="M-20 215 L320 -15" stroke="#000000" strokeWidth="42" />
        </g>
      );
    case 'trinidad':
      return (
        <g>
          <rect width="300" height="200" fill="#CE1126" />
          <path d="M-10 -20 L310 220" stroke="#FFFFFF" strokeWidth="58" />
          <path d="M-10 -20 L310 220" stroke="#000000" strokeWidth="38" />
        </g>
      );
    case 'panama':
      return (
        <g>
          <rect x="0" y="0" width="150" height="100" fill="#FFFFFF" />
          <rect x="150" y="0" width="150" height="100" fill="#D21034" />
          <rect x="0" y="100" width="150" height="100" fill="#005293" />
          <rect x="150" y="100" width="150" height="100" fill="#FFFFFF" />
          <Star cx={75} cy={50} r={24} fill="#005293" />
          <Star cx={225} cy={150} r={24} fill="#D21034" />
        </g>
      );
    case 'ghana':
      return (
        <g>
          <rect x="0" y="0" width="300" height="66.7" fill="#CE1126" />
          <rect x="0" y="66.7" width="300" height="66.6" fill="#FCD116" />
          <rect x="0" y="133.3" width="300" height="66.7" fill="#006B3F" />
          <Star cx={150} cy={100} r={28} fill="#000000" />
        </g>
      );
    case 'cambodia':
      return (
        <g>
          <rect x="0" y="0" width="300" height="50" fill="#032EA1" />
          <rect x="0" y="50" width="300" height="100" fill="#E00025" />
          <rect x="0" y="150" width="300" height="50" fill="#032EA1" />
          {/* Stylized 3-tower Angkor Wat silhouette */}
          <path
            d="M96 134 H204 V126 H196 V112 H186 V96 L180 84 L174 96 V108 H162 V84 L150 64 L138 84 V108 H126 V96 L120 84 L114 96 V112 H104 V126 H96 Z"
            fill="#FFFFFF"
          />
        </g>
      );
    case 'seychelles':
      return (
        <g>
          <rect width="300" height="200" fill="#007A3D" />
          <polygon points="0,200 0,0 100,0" fill="#003F87" />
          <polygon points="0,200 100,0 200,0" fill="#FCD856" />
          <polygon points="0,200 200,0 300,0 300,67" fill="#D62828" />
          <polygon points="0,200 300,67 300,134" fill="#FFFFFF" />
        </g>
      );
    case 'nepal':
      return (
        <g>
          <rect width="300" height="200" fill="#0D1730" />
          <polygon
            points="78,12 222,102 134,102 228,188 78,188"
            fill="#DC143C"
            stroke="#003893"
            strokeWidth="10"
            strokeLinejoin="miter"
          />
          <circle cx="118" cy="82" r="14" fill="#FFFFFF" />
          <circle cx="118" cy="76" r="12" fill="#DC143C" />
          <Star cx={118} cy={148} r={20} fill="#FFFFFF" points={12} />
        </g>
      );
    case 'spain':
      return (
        <g>
          <rect x="0" y="0" width="300" height="50" fill="#AA151B" />
          <rect x="0" y="50" width="300" height="100" fill="#F1BF00" />
          <rect x="0" y="150" width="300" height="50" fill="#AA151B" />
          {/* Stylized Coat of Arms shield */}
          <rect x="76" y="74" width="32" height="44" rx="8" fill="#AA151B" stroke="#854D0E" strokeWidth="2.5" />
          <rect x="82" y="80" width="10" height="16" fill="#F1BF00" />
          <rect x="92" y="96" width="10" height="16" fill="#F1BF00" />
          <path d="M74 72 H110 L104 62 H80 Z" fill="#D97706" />
          <rect x="66" y="76" width="6" height="42" fill="#E5E7EB" />
          <rect x="112" y="76" width="6" height="42" fill="#E5E7EB" />
        </g>
      );
    case 'portugal':
      return (
        <g>
          <rect x="0" y="0" width="120" height="200" fill="#006600" />
          <rect x="120" y="0" width="180" height="200" fill="#FF0000" />
          <circle cx="120" cy="100" r="38" fill="none" stroke="#FFCC00" strokeWidth="6" />
          <path d="M88 100 H152 M120 68 V132" stroke="#FFCC00" strokeWidth="4" />
          <rect x="104" y="80" width="32" height="40" rx="8" fill="#FF0000" stroke="#FFCC00" strokeWidth="3" />
          <rect x="110" y="87" width="20" height="26" rx="4" fill="#FFFFFF" />
        </g>
      );
    case 'north_macedonia':
      return (
        <g>
          <rect width="300" height="200" fill="#D20000" />
          <polygon points="150,100 0,0 45,0" fill="#FFE600" />
          <polygon points="150,100 255,0 300,0" fill="#FFE600" />
          <polygon points="150,100 300,200 255,200" fill="#FFE600" />
          <polygon points="150,100 45,200 0,200" fill="#FFE600" />
          <polygon points="150,100 132,0 168,0" fill="#FFE600" />
          <polygon points="150,100 132,200 168,200" fill="#FFE600" />
          <polygon points="150,100 0,84 0,116" fill="#FFE600" />
          <polygon points="150,100 300,84 300,116" fill="#FFE600" />
          <circle cx="150" cy="100" r="34" fill="#D20000" />
          <circle cx="150" cy="100" r="27" fill="#FFE600" />
        </g>
      );
  }
}
