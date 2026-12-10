import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { FlagVisualId, StudioVisualSpec } from '../game/types';
import {
  EXTRA_FLAG_IDS,
  VECTOR_DIAGRAM_IDS,
  type ExtraFlagId,
  type VectorDiagramId,
} from '../game/visualRegistry';
import { renderExtraFlagBody } from './ExtraFlagsSvg';
import { renderVectorDiagramBody } from './VectorDiagramsSvg';

const EXTRA_FLAG_SET: ReadonlySet<string> = new Set(EXTRA_FLAG_IDS);
const VECTOR_DIAGRAM_SET: ReadonlySet<string> = new Set(VECTOR_DIAGRAM_IDS);

function StarPolygon({ cx, cy, r, fill }: { cx: number; cy: number; r: number; fill: string }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.4;
    pts.push(`${(cx + Math.cos(angle) * rad).toFixed(1)},${(cy + Math.sin(angle) * rad).toFixed(1)}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} />;
}

function FlagSvg({ flagId, alt }: { flagId: FlagVisualId; alt: string }) {
  const isExtraFlag = EXTRA_FLAG_SET.has(flagId);
  const isDiagram = VECTOR_DIAGRAM_SET.has(flagId);

  return (
    <svg
      viewBox="0 0 300 200"
      role="img"
      aria-label={alt}
      className="h-full w-full object-contain rounded-lg shadow-md"
    >
      {isExtraFlag && renderExtraFlagBody(flagId as ExtraFlagId)}
      {isDiagram && renderVectorDiagramBody(flagId as VectorDiagramId)}
      {flagId === 'japan' && (
        <g>
          <rect width="300" height="200" fill="#FFFFFF" />
          <circle cx="150" cy="100" r="56" fill="#BC002D" />
        </g>
      )}
      {flagId === 'switzerland' && (
        <g>
          <rect x="50" y="0" width="200" height="200" fill="#D52B1E" />
          <rect x="130" y="38" width="40" height="124" fill="#FFFFFF" />
          <rect x="88" y="80" width="124" height="40" fill="#FFFFFF" />
        </g>
      )}
      {flagId === 'canada' && (
        <g>
          <rect width="300" height="200" fill="#FFFFFF" />
          <rect x="0" y="0" width="75" height="200" fill="#D80621" />
          <rect x="225" y="0" width="75" height="200" fill="#D80621" />
          <path
            d="M150 38L160 68L178 60L170 86L194 78L185 96L202 104L178 122L184 134L154 130L154 162H146L146 130L116 134L122 122L98 104L115 96L106 78L130 86L122 60L140 68Z"
            fill="#D80621"
          />
        </g>
      )}
      {flagId === 'brazil' && (
        <g>
          <rect width="300" height="200" fill="#009B3A" />
          <polygon points="150,24 274,100 150,176 26,100" fill="#FFDF00" />
          <circle cx="150" cy="100" r="46" fill="#002776" />
          <path
            d="M106 92 C136 80, 174 86, 196 108"
            stroke="#FFFFFF"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
          />
          <circle cx="136" cy="116" r="2.2" fill="#FFFFFF" />
          <circle cx="150" cy="122" r="2.5" fill="#FFFFFF" />
          <circle cx="164" cy="114" r="2.2" fill="#FFFFFF" />
          <circle cx="152" cy="108" r="2" fill="#FFFFFF" />
          <circle cx="168" cy="126" r="1.8" fill="#FFFFFF" />
        </g>
      )}
      {flagId === 'south_korea' && (
        <g>
          <rect width="300" height="200" fill="#FFFFFF" />
          <g transform="rotate(-33.7 150 100)">
            <path d="M150 56 A44 44 0 0 1 150 144 A22 22 0 0 1 150 100 A22 22 0 0 0 150 56 Z" fill="#CD2E3A" />
            <path d="M150 144 A44 44 0 0 1 150 56 A22 22 0 0 1 150 100 A22 22 0 0 0 150 144 Z" fill="#0047A0" />
          </g>
          <g stroke="#111827" strokeWidth="6" strokeLinecap="butt">
            <g transform="translate(68 50) rotate(-35)">
              <line x1="-20" y1="-10" x2="20" y2="-10" />
              <line x1="-20" y1="0" x2="20" y2="0" />
              <line x1="-20" y1="10" x2="20" y2="10" />
            </g>
            <g transform="translate(232 50) rotate(35)">
              <line x1="-20" y1="-10" x2="-3" y2="-10" />
              <line x1="3" y1="-10" x2="20" y2="-10" />
              <line x1="-20" y1="0" x2="20" y2="0" />
              <line x1="-20" y1="10" x2="-3" y2="10" />
              <line x1="3" y1="10" x2="20" y2="10" />
            </g>
            <g transform="translate(68 150) rotate(35)">
              <line x1="-20" y1="-10" x2="20" y2="-10" />
              <line x1="-20" y1="0" x2="-3" y2="0" />
              <line x1="3" y1="0" x2="20" y2="0" />
              <line x1="-20" y1="10" x2="20" y2="10" />
            </g>
            <g transform="translate(232 150) rotate(-35)">
              <line x1="-20" y1="-10" x2="-3" y2="-10" />
              <line x1="3" y1="-10" x2="20" y2="-10" />
              <line x1="-20" y1="0" x2="-3" y2="0" />
              <line x1="3" y1="0" x2="20" y2="0" />
              <line x1="-20" y1="10" x2="-3" y2="10" />
              <line x1="3" y1="10" x2="20" y2="10" />
            </g>
          </g>
        </g>
      )}
      {flagId === 'uk' && (
        <g>
          <rect width="300" height="200" fill="#012169" />
          <path d="M0 0 L300 200 M300 0 L0 200" stroke="#FFFFFF" strokeWidth="36" />
          <path d="M0 0 L300 200 M300 0 L0 200" stroke="#C8102E" strokeWidth="14" />
          <path d="M150 0 V200 M0 100 H300" stroke="#FFFFFF" strokeWidth="54" />
          <path d="M150 0 V200 M0 100 H300" stroke="#C8102E" strokeWidth="32" />
        </g>
      )}
      {flagId === 'france' && (
        <g>
          <rect x="0" y="0" width="100" height="200" fill="#002654" />
          <rect x="100" y="0" width="100" height="200" fill="#FFFFFF" />
          <rect x="200" y="0" width="100" height="200" fill="#CE1126" />
        </g>
      )}
      {flagId === 'germany' && (
        <g>
          <rect x="0" y="0" width="300" height="66.7" fill="#111111" />
          <rect x="0" y="66.7" width="300" height="66.7" fill="#DD0000" />
          <rect x="0" y="133.3" width="300" height="66.7" fill="#FFCE00" />
        </g>
      )}
      {flagId === 'italy' && (
        <g>
          <rect x="0" y="0" width="100" height="200" fill="#009246" />
          <rect x="100" y="0" width="100" height="200" fill="#FFFFFF" />
          <rect x="200" y="0" width="100" height="200" fill="#CE2B37" />
        </g>
      )}
      {flagId === 'thailand' && (
        <g>
          <rect x="0" y="0" width="300" height="33.3" fill="#A51931" />
          <rect x="0" y="33.3" width="300" height="33.3" fill="#F4F5F8" />
          <rect x="0" y="66.6" width="300" height="66.8" fill="#2D2A4A" />
          <rect x="0" y="133.4" width="300" height="33.3" fill="#F4F5F8" />
          <rect x="0" y="166.7" width="300" height="33.3" fill="#A51931" />
        </g>
      )}
      {flagId === 'vietnam' && (
        <g>
          <rect width="300" height="200" fill="#DA251D" />
          <StarPolygon cx={150} cy={100} r={54} fill="#FFFF00" />
        </g>
      )}
      {flagId === 'sweden' && (
        <g>
          <rect width="300" height="200" fill="#006AA7" />
          <rect x="88" y="0" width="38" height="200" fill="#FECC02" />
          <rect x="0" y="81" width="300" height="38" fill="#FECC02" />
        </g>
      )}
      {flagId === 'norway' && (
        <g>
          <rect width="300" height="200" fill="#BA0C2F" />
          <rect x="82" y="0" width="50" height="200" fill="#FFFFFF" />
          <rect x="0" y="75" width="300" height="50" fill="#FFFFFF" />
          <rect x="94" y="0" width="26" height="200" fill="#00205B" />
          <rect x="0" y="87" width="300" height="26" fill="#00205B" />
        </g>
      )}
      {flagId === 'greece' && (
        <g>
          <rect width="300" height="200" fill="#0D5EAF" />
          {[1, 3, 5, 7].map((i) => (
            <rect key={i} x="0" y={(200 / 9) * i} width="300" height={200 / 9} fill="#FFFFFF" />
          ))}
          <rect x="0" y="0" width="111" height={(200 / 9) * 5} fill="#0D5EAF" />
          <rect x="44" y="0" width="23" height={(200 / 9) * 5} fill="#FFFFFF" />
          <rect x="0" y="44" width="111" height="23" fill="#FFFFFF" />
        </g>
      )}
      {flagId === 'argentina' && (
        <g>
          <rect x="0" y="0" width="300" height="66.7" fill="#74ACDF" />
          <rect x="0" y="66.7" width="300" height="66.6" fill="#FFFFFF" />
          <rect x="0" y="133.3" width="300" height="66.7" fill="#74ACDF" />
          <circle cx="150" cy="100" r="18" fill="#F6B40E" stroke="#85340A" strokeWidth="1.5" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * Math.PI) / 6;
            return (
              <line
                key={i}
                x1={150 + Math.cos(a) * 19}
                y1={100 + Math.sin(a) * 19}
                x2={150 + Math.cos(a) * 29}
                y2={100 + Math.sin(a) * 29}
                stroke="#F6B40E"
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          })}
        </g>
      )}
      {flagId === 'turkey' && (
        <g>
          <rect width="300" height="200" fill="#E30A17" />
          <circle cx="122" cy="100" r="48" fill="#FFFFFF" />
          <circle cx="134" cy="100" r="39" fill="#E30A17" />
          <StarPolygon cx={182} cy={100} r={22} fill="#FFFFFF" />
        </g>
      )}
      {flagId === 'india' && (
        <g>
          <rect x="0" y="0" width="300" height="66.7" fill="#FF9933" />
          <rect x="0" y="66.7" width="300" height="66.6" fill="#FFFFFF" />
          <rect x="0" y="133.3" width="300" height="66.7" fill="#138808" />
          <circle cx="150" cy="100" r="24" fill="none" stroke="#000080" strokeWidth="3" />
          <circle cx="150" cy="100" r="4" fill="#000080" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * Math.PI) / 6;
            return (
              <line
                key={i}
                x1={150 - Math.cos(a) * 23}
                y1={100 - Math.sin(a) * 23}
                x2={150 + Math.cos(a) * 23}
                y2={100 + Math.sin(a) * 23}
                stroke="#000080"
                strokeWidth="1.6"
              />
            );
          })}
        </g>
      )}
      {flagId === 'china' && (
        <g>
          <rect width="300" height="200" fill="#DE2910" />
          <StarPolygon cx={56} cy={56} r={26} fill="#FFDE00" />
          <StarPolygon cx={104} cy={26} r={9} fill="#FFDE00" />
          <StarPolygon cx={120} cy={46} r={9} fill="#FFDE00" />
          <StarPolygon cx={120} cy={72} r={9} fill="#FFDE00" />
          <StarPolygon cx={104} cy={92} r={9} fill="#FFDE00" />
        </g>
      )}
    </svg>
  );
}

interface PictureVisualProps {
  imageUrl?: string;
  flagId?: FlagVisualId;
  visualSpec?: StudioVisualSpec;
  alt: string;
  jigsawRevealOrder?: number[] | null;
  jigsawOpenedCount?: number;
  compact?: boolean;
}

export function PictureVisual({
  imageUrl,
  flagId,
  alt,
  jigsawRevealOrder = null,
  jigsawOpenedCount = 9,
  compact = false,
}: PictureVisualProps) {
  const [loaded, setLoaded] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setRetryCount(0);
    setFailed(false);
  }, [imageUrl]);

  const effectiveSrc =
    imageUrl && retryCount > 0
      ? `${imageUrl}${imageUrl.includes('?') ? '&' : '?'}r=${retryCount}`
      : imageUrl;

  const revealedTiles =
    jigsawRevealOrder && jigsawOpenedCount < 9
      ? new Set(jigsawRevealOrder.slice(0, Math.max(0, jigsawOpenedCount)))
      : null;

  return (
    <div
      data-testid="picture-trivia-frame"
      className={`relative mx-auto w-full ${
        compact ? 'max-w-[290px]' : 'max-w-[430px]'
      } aspect-[4/3] overflow-hidden rounded-xl bg-[#1A1A18] border border-[#2E2E2A] flex items-center justify-center transition-all duration-200`}
    >
      {flagId ? (
        <div className="h-full w-full p-5 flex items-center justify-center bg-[#181816]">
          <FlagSvg flagId={flagId} alt={alt} />
        </div>
      ) : effectiveSrc && !failed ? (
        <>
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#1F1F1D]"
            />
          )}
          <img
            src={effectiveSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => {
              if (retryCount < 1) {
                setTimeout(() => setRetryCount((c) => c + 1), 450);
              } else {
                setFailed(true);
              }
            }}
            className={`h-full w-full object-cover object-[center_22%] transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center gap-2 p-6 text-[#9C998F]">
          <ImageOff className="h-7 w-7 text-[#76736A]" />
          <span className="text-sm text-center">{alt}</span>
        </div>
      )}

      {/* Fan Pan Tae 3x3 Jigsaw Reveal Board (100% opaque closed tiles) */}
      {revealedTiles && (
        <div
          data-testid="jigsaw-board-overlay"
          aria-label={`แผ่นป้ายจิ๊กซอว์เปิดแล้ว ${jigsawOpenedCount} จาก 9 แผ่น`}
          className="pointer-events-none absolute inset-0 z-10 grid grid-cols-3 grid-rows-3"
        >
          {Array.from({ length: 9 }).map((_, tileIdx) => {
            const isOpen = revealedTiles.has(tileIdx);
            return (
              <div
                key={tileIdx}
                className={`flex items-center justify-center border border-[#2F2F2A] bg-[#181816] transition-all duration-300 ${
                  isOpen ? 'opacity-0 scale-90' : 'opacity-100 scale-100'
                }`}
              >
                <span className="font-mono-nums text-2xl sm:text-3xl font-semibold text-[#D9B668] tabular-nums select-none">
                  {tileIdx + 1}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
