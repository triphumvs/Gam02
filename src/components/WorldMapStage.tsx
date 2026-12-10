import {
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { MapPin, Check, Crosshair, Plus, Minus, RotateCcw } from 'lucide-react';
import type { MapPlayerPin } from '../game/types';
import { soundEngine } from '../utils/sound';
import {
  INITIAL_VIEWBOX,
  MAP_H,
  MAP_W,
  MAX_ZOOM,
  MIN_ZOOM,
  buildGeodesicArcPath,
  clampViewBox,
  clientPointToMapPoint,
  findCountryAtCoord,
  getWorldMapData,
  projectLatLng,
  unprojectSvgPoint,
  zoomViewBox,
  type MapViewBox,
  type PrecomputedWorldMap,
} from '../utils/worldMapProjection';

interface StaticAtlasBaseProps {
  mapData: PrecomputedWorldMap;
  invZoom: number;
}

const StaticAtlasBase = memo(function StaticAtlasBase({
  mapData,
  invZoom,
}: StaticAtlasBaseProps) {
  return (
    <g data-testid="world-map-base" pointerEvents="none">
      {/* Matte Obsidian Surround */}
      <rect width={MAP_W} height={MAP_H} fill="#0D1012" />

      {/* Ocean Sphere */}
      <path d={mapData.spherePath} fill="url(#atlas-ocean-grad)" />

      {/* Subtle Latitude / Longitude Graticule */}
      <path
        d={mapData.graticulePath}
        fill="none"
        stroke="#EAE7DF"
        strokeOpacity="0.06"
        strokeWidth={0.7 * invZoom}
      />

      {/* Equator Reference Line */}
      <path
        d={mapData.equatorPath}
        fill="none"
        stroke="#D9B668"
        strokeOpacity="0.28"
        strokeWidth={0.85 * invZoom}
        strokeDasharray={`${5 * invZoom} ${4 * invZoom}`}
      />

      {/* Monochrome Dark Minimal Landmasses + Crisp Coastlines */}
      <path
        data-testid="world-map-land"
        d={mapData.landPath}
        fill="url(#atlas-land-grad)"
        stroke="#4A4D47"
        strokeOpacity="0.9"
        strokeWidth={0.85 * invZoom}
        strokeLinejoin="round"
      />

      {/* Accurate Natural Earth Country Borders */}
      <path
        data-testid="world-map-borders"
        d={mapData.countryBordersPath}
        fill="none"
        stroke="#141413"
        strokeOpacity="0.85"
        strokeWidth={0.7 * invZoom}
        strokeLinejoin="round"
      />

      {/* Outer Hairline Globe Rim */}
      <path
        d={mapData.spherePath}
        fill="none"
        stroke="#3A3D39"
        strokeOpacity="0.8"
        strokeWidth={1.1 * invZoom}
      />
    </g>
  );
});

interface WorldMapStageProps {
  questionId: string;
  playerId: string;
  isReveal: boolean;
  hasLocked: boolean;
  targetLat: number | null;
  targetLng: number | null;
  targetPlaceName: string | null;
  targetCountry: string | null;
  playerPins: MapPlayerPin[];
  onSubmitPin: (lat: number, lng: number) => void;
}

interface DragState {
  pointerId: number;
  startClientX: number;
  startClientY: number;
  startViewBox: MapViewBox;
  moved: boolean;
}

export function WorldMapStage({
  questionId,
  playerId,
  isReveal,
  hasLocked,
  targetLat,
  targetLng,
  targetPlaceName,
  targetCountry,
  playerPins,
  onSubmitPin,
}: WorldMapStageProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);
  const [viewBox, setViewBox] = useState<MapViewBox>(INITIAL_VIEWBOX);
  const [isDragging, setIsDragging] = useState(false);

  // Precomputed Natural Earth 1:110m cartographic paths (memoized once)
  const mapData = useMemo(() => getWorldMapData(), []);

  useEffect(() => {
    setPicked(null);
    setViewBox(INITIAL_VIEWBOX);
  }, [questionId]);

  useEffect(() => {
    if (isReveal) {
      setViewBox(INITIAL_VIEWBOX);
    }
  }, [isReveal]);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      setViewBox((prev) => {
        const currentZoom = MAP_W / prev.w;
        const factor = e.deltaY < 0 ? 1.32 : 1 / 1.32;
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, currentZoom * factor));
        const anchor = clientPointToMapPoint(e.clientX, e.clientY, rect, prev);
        return zoomViewBox(prev, nextZoom, anchor.x, anchor.y);
      });
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const zoom = MAP_W / viewBox.w;
  const invZoom = 1 / zoom;
  const canPick = !isReveal && !hasLocked;

  const handleZoomStep = (factor: number) => {
    soundEngine.playClick();
    setViewBox((prev) => {
      const currentZoom = MAP_W / prev.w;
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, currentZoom * factor));
      return zoomViewBox(prev, nextZoom);
    });
  };

  const handleResetZoom = () => {
    soundEngine.playClick();
    setViewBox(INITIAL_VIEWBOX);
  };

  const placePinAtClient = (clientX: number, clientY: number) => {
    if (!canPick) return;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const mapPt = clientPointToMapPoint(clientX, clientY, rect, viewBox);
    const coords = unprojectSvgPoint(mapPt.x, mapPt.y);
    if (!coords) return;

    setPicked(coords);
    soundEngine.playClick();
  };

  const handlePointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startViewBox: viewBox,
      moved: false,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const dxPx = e.clientX - drag.startClientX;
    const dyPx = e.clientY - drag.startClientY;

    if (!drag.moved && Math.hypot(dxPx, dyPx) >= 6) {
      drag.moved = true;
      if (zoom > 1.01) {
        setIsDragging(true);
      }
    }

    if (drag.moved && zoom > 1.01) {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dxMap = (dxPx / rect.width) * drag.startViewBox.w;
      const dyMap = (dyPx / rect.height) * drag.startViewBox.h;

      setViewBox(
        clampViewBox({
          x: drag.startViewBox.x - dxMap,
          y: drag.startViewBox.y - dyMap,
          w: drag.startViewBox.w,
          h: drag.startViewBox.h,
        })
      );
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasDrag = drag.moved;
    dragRef.current = null;
    setIsDragging(false);

    if (!wasDrag) {
      placePinAtClient(e.clientX, e.clientY);
    }
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleConfirmPin = () => {
    if (!picked || !canPick) return;
    soundEngine.playLockIn();
    onSubmitPin(picked.lat, picked.lng);
  };

  const pickedSvg = useMemo(
    () => (picked ? projectLatLng(picked.lat, picked.lng) : null),
    [picked]
  );

  const targetSvg = useMemo(
    () =>
      isReveal && targetLat !== null && targetLng !== null
        ? projectLatLng(targetLat, targetLng)
        : null,
    [isReveal, targetLat, targetLng]
  );

  const targetCountryShape = useMemo(
    () =>
      isReveal && targetLat !== null && targetLng !== null
        ? findCountryAtCoord(targetLat, targetLng)
        : null,
    [isReveal, targetLat, targetLng]
  );

  const geodesicArcs = useMemo(() => {
    if (!isReveal || targetLat === null || targetLng === null) return [];
    return playerPins.map((pin) => ({
      playerId: pin.playerId,
      isMe: pin.playerId === playerId,
      d: buildGeodesicArcPath(pin.lat, pin.lng, targetLat, targetLng),
    }));
  }, [isReveal, playerId, playerPins, targetLat, targetLng]);

  const formatCoord = (lat: number, lng: number) => {
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(1)}°${ns}, ${Math.abs(lng).toFixed(1)}°${ew}`;
  };

  const targetLabelAbove = targetSvg ? targetSvg.y > MAP_H - 64 : false;

  return (
    <div data-testid="world-map-stage" className="mx-auto w-full max-w-4xl flex flex-col gap-3">
      {/* Monochrome Dark Minimal Atlas Frame */}
      <div
        ref={frameRef}
        className="minimal-panel relative overflow-hidden p-1.5"
      >
        <div className="relative overflow-hidden rounded-[10px] bg-[#0D1012] border border-[#262724]">
          <svg
            ref={svgRef}
            viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
            role="img"
            aria-label="แผนที่โลก Natural Earth สำหรับปักหมุดคำตอบ"
            data-testid="world-map-svg"
            data-zoom={zoom.toFixed(2)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
            className={`block w-full aspect-[1000/520] select-none touch-none ${
              isDragging
                ? 'cursor-grabbing'
                : canPick
                  ? 'cursor-crosshair'
                  : zoom > 1.01
                    ? 'cursor-grab'
                    : 'cursor-default'
            }`}
          >
            <defs>
              <radialGradient id="atlas-ocean-grad" cx="50%" cy="46%" r="65%">
                <stop offset="0%" stopColor="#14191D" />
                <stop offset="68%" stopColor="#101417" />
                <stop offset="100%" stopColor="#0C0F11" />
              </radialGradient>
              <linearGradient id="atlas-land-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2B2E2A" />
                <stop offset="100%" stopColor="#222421" />
              </linearGradient>
            </defs>

            {/* Memoized Static Natural Earth Base Layer */}
            <StaticAtlasBase mapData={mapData} invZoom={invZoom} />

            {/* Target Country Sage Highlight on Reveal */}
            {isReveal && targetCountryShape && (
              <path
                data-testid="target-country-highlight"
                d={targetCountryShape.d}
                fill="#34A876"
                fillOpacity="0.45"
                stroke="#5CD19C"
                strokeWidth={1.6 * invZoom}
                strokeLinejoin="round"
                pointerEvents="none"
              />
            )}

            {/* REVEAL: True Spherical Great-Circle Geodesic Arcs */}
            {isReveal &&
              geodesicArcs.map((arc) => (
                <path
                  key={`arc-${arc.playerId}`}
                  d={arc.d}
                  fill="none"
                  stroke={arc.isMe ? '#E05236' : '#D9B668'}
                  strokeWidth={(arc.isMe ? 2.4 : 1.5) * invZoom}
                  strokeDasharray={`${6 * invZoom} ${4 * invZoom}`}
                  strokeOpacity={arc.isMe ? 0.95 : 0.68}
                  strokeLinecap="round"
                  pointerEvents="none"
                />
              ))}

            {/* QUESTION PHASE: Current Player's Tentative / Locked Vermilion Pin */}
            {!isReveal && pickedSvg && (
              <g
                transform={`translate(${pickedSvg.x}, ${pickedSvg.y}) scale(${invZoom})`}
                pointerEvents="none"
              >
                <circle r="15" fill="#E05236" fillOpacity="0.22" />
                <circle r="4.2" fill="#E05236" stroke="#141413" strokeWidth="1.6" />
                <path
                  d="M0 -24 C-8 -24 -13 -18 -13 -11 C-13 -3 0 0 0 0 C0 0 13 -3 13 -11 C13 -18 8 -24 0 -24 Z"
                  fill="#E05236"
                  stroke="#141413"
                  strokeWidth="1.8"
                />
                <circle cx="0" cy="-12" r="3.6" fill="#EAE7DF" />
              </g>
            )}

            {/* REVEAL: All Players' Pins */}
            {isReveal &&
              playerPins.map((pin) => {
                const pt = projectLatLng(pin.lat, pin.lng);
                if (!pt) return null;
                const isMe = pin.playerId === playerId;
                const labelBelow = pt.y < 32;
                return (
                  <g
                    key={`pin-${pin.playerId}`}
                    transform={`translate(${pt.x}, ${pt.y}) scale(${invZoom})`}
                    pointerEvents="none"
                  >
                    <circle
                      r={isMe ? 7.2 : 5.6}
                      fill={isMe ? '#E05236' : '#D9B668'}
                      stroke="#141413"
                      strokeWidth="1.8"
                    />
                    <text
                      x="0"
                      y={labelBelow ? 18 : -11}
                      textAnchor="middle"
                      fill="#EAE7DF"
                      fontSize="11"
                      fontWeight="600"
                      stroke="#0D1012"
                      strokeWidth="3.2"
                      paintOrder="stroke"
                    >
                      {pin.playerName}
                    </text>
                  </g>
                );
              })}

            {/* REVEAL: True Target Sage Star Pin */}
            {isReveal && targetSvg && (
              <g
                transform={`translate(${targetSvg.x}, ${targetSvg.y}) scale(${invZoom})`}
                pointerEvents="none"
              >
                <circle
                  r="18"
                  fill="#34A876"
                  fillOpacity="0.22"
                  stroke="#5CD19C"
                  strokeWidth="1.4"
                />
                <circle r="8" fill="#34A876" stroke="#EAE7DF" strokeWidth="1.8" />
                <path
                  d="M0 -4.5 L1.3 -1.3 L4.5 -1.3 L2.0 0.8 L2.8 4.1 L0 2.1 L-2.8 4.1 L-2.0 0.8 L-4.5 -1.3 L-1.3 -1.3 Z"
                  fill="#EAE7DF"
                />
                {targetPlaceName && (
                  <text
                    x="0"
                    y={targetLabelAbove ? -16 : 23}
                    textAnchor="middle"
                    fill="#D9B668"
                    fontSize="12.5"
                    fontWeight="700"
                    stroke="#0D1012"
                    strokeWidth="4"
                    paintOrder="stroke"
                  >
                    {targetPlaceName}
                    {targetCountry ? ` (${targetCountry})` : ''}
                  </text>
                )}
              </g>
            )}
          </svg>

          {/* Top-Right Minimal Dark Zoom Controls */}
          <div
            className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-xl bg-[#181816]/95 border border-[#2F2F2A] p-1"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="ซูมเข้า"
              disabled={zoom >= MAX_ZOOM - 0.05}
              onClick={() => handleZoomStep(1.5)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#C8C4BA] hover:bg-[#262622] hover:text-[#EAE7DF] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="ซูมออก"
              disabled={zoom <= MIN_ZOOM + 0.05}
              onClick={() => handleZoomStep(1 / 1.5)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#C8C4BA] hover:bg-[#262622] hover:text-[#EAE7DF] disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Minus className="h-4 w-4" />
            </button>
            {zoom > 1.05 && (
              <button
                type="button"
                aria-label="รีเซ็ตมุมมองแผนที่"
                onClick={handleResetZoom}
                className="inline-flex h-8 px-2 items-center gap-1 rounded-lg bg-[#26231C] font-mono-nums text-xs font-medium text-[#D9B668] hover:bg-[#312D23] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{zoom.toFixed(1)}×</span>
              </button>
            )}
          </div>

          {/* Bottom Coordinate Strip Inside Map Frame */}
          {!isReveal && (
            <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413]/92 border border-[#2F2F2A] px-2.5 py-1 font-mono-nums text-[#C8C4BA]">
                <Crosshair className="h-3.5 w-3.5 text-[#D9B668] shrink-0" />
                {picked
                  ? `พิกัด: ${formatCoord(picked.lat, picked.lng)}`
                  : 'คลิกเพื่อปักหมุด · ซูม/ลากแผนที่ได้'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action / Reveal Distance Strip */}
      {!isReveal ? (
        hasLocked ? (
          <div className="rounded-xl bg-[#162B22] border border-[#2B5C45] px-4 py-3 text-center text-sm font-medium text-[#8CE0B8]">
            ปักหมุดยืนยันเรียบร้อยแล้ว · รอเพื่อนๆ ปักหมุดให้ครบ
          </div>
        ) : (
          <button
            type="button"
            data-testid="submit-map-btn"
            disabled={!picked}
            onClick={handleConfirmPin}
            className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E05236] hover:bg-[#EA644A] px-6 font-sans text-sm sm:text-base font-semibold text-white disabled:bg-[#232320] disabled:text-[#6E6C64] disabled:border disabled:border-[#2E2E2A] disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {picked ? <Check className="h-4 w-4 stroke-[2.5]" /> : <MapPin className="h-4 w-4" />}
            <span>{picked ? 'ปักหมุดยืนยันตำแหน่งนี้' : 'แตะบนแผนที่ก่อนเพื่อปักหมุด'}</span>
          </button>
        )
      ) : (
        playerPins.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {playerPins.slice(0, 3).map((pin, idx) => (
              <div
                key={pin.playerId}
                className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between text-xs sm:text-sm ${
                  pin.playerId === playerId
                    ? 'bg-[#26231C] border-[#D9B668]/40 text-[#EAE7DF]'
                    : 'bg-[#1C1C1A] border-[#2C2C28] text-[#C8C4BA]'
                }`}
              >
                <span className="truncate font-medium">
                  #{idx + 1} {pin.playerName}
                </span>
                <span className="font-mono-nums text-[#5CD19C] font-semibold shrink-0 ml-2">
                  {pin.distanceKm.toLocaleString()} กม.
                </span>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
