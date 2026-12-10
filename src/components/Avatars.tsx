import type { AvatarId } from '../game/types';

export const AVATAR_LABELS: Record<AvatarId, string> = {
  fox: 'จิ้งจอก',
  owl: 'นกฮูก',
  cat: 'แมวส้ม',
  shiba: 'ชิบะ',
  panda: 'แพนด้า',
  frog: 'กบน้อย',
  rabbit: 'กระต่าย',
  dragon: 'มังกรทอง',
};

const AVATAR_BG: Record<AvatarId, string> = {
  fox: '#9A4626',
  owl: '#3C467A',
  cat: '#9D6C25',
  shiba: '#8F7326',
  panda: '#343635',
  frog: '#296346',
  rabbit: '#8A385C',
  dragon: '#8F2D27',
};

export function PlayerAvatar({
  avatar,
  size = 40,
  className = '',
}: {
  avatar: AvatarId;
  size?: number;
  className?: string;
}) {
  const bg = AVATAR_BG[avatar] ?? '#343635';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="10"
        fill={bg}
        stroke="#141413"
        strokeWidth="1.8"
      />
      {avatar === 'fox' && (
        <g>
          <path d="M12 15L19 20L13 28Z" fill="#E98A48" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M36 15L29 20L35 28Z" fill="#E98A48" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M13 22C13 17 18 15 24 15C30 15 35 17 35 22C35 30 29 36 24 37C19 36 13 30 13 22Z" fill="#DF7232" stroke="#141413" strokeWidth="1.6" />
          <path d="M15 27C18 26 21 29 24 35C27 29 30 26 33 27C31 33 27 36 24 37C21 36 17 33 15 27Z" fill="#F5EFE6" />
          <circle cx="19" cy="24" r="1.9" fill="#141413" />
          <circle cx="29" cy="24" r="1.9" fill="#141413" />
          <circle cx="24" cy="31" r="2.1" fill="#141413" />
        </g>
      )}
      {avatar === 'owl' && (
        <g>
          <path d="M14 14L20 18L15 23Z" fill="#8C97C9" stroke="#141413" strokeWidth="1.5" />
          <path d="M34 14L28 18L33 23Z" fill="#8C97C9" stroke="#141413" strokeWidth="1.5" />
          <ellipse cx="24" cy="26" rx="11.5" ry="11" fill="#5D69A8" stroke="#141413" strokeWidth="1.6" />
          <circle cx="19.5" cy="24" r="4.5" fill="#F5EFE6" stroke="#141413" strokeWidth="1.5" />
          <circle cx="28.5" cy="24" r="4.5" fill="#F5EFE6" stroke="#141413" strokeWidth="1.5" />
          <circle cx="19.5" cy="24" r="1.9" fill="#141413" />
          <circle cx="28.5" cy="24" r="1.9" fill="#141413" />
          <path d="M22 28L24 32L26 28Z" fill="#D9B668" stroke="#141413" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
      )}
      {avatar === 'cat' && (
        <g>
          <path d="M13 13L20 18L13 24Z" fill="#E6B85C" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M35 13L28 18L35 24Z" fill="#E6B85C" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="24" cy="26" r="11.5" fill="#D99A38" stroke="#141413" strokeWidth="1.6" />
          <path d="M21 15.5V19M24 15V19.5M27 15.5V19" stroke="#7A4C15" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="19.5" cy="25" r="1.9" fill="#141413" />
          <circle cx="28.5" cy="25" r="1.9" fill="#141413" />
          <path d="M21.5 29.5C22.5 31 24 30.5 24 29C24 30.5 25.5 31 26.5 29.5" stroke="#141413" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {avatar === 'shiba' && (
        <g>
          <path d="M12 16L19 18L14 25Z" fill="#D9B668" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M36 16L29 18L34 25Z" fill="#D9B668" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
          <ellipse cx="24" cy="26.5" rx="12" ry="10.5" fill="#CFA246" stroke="#141413" strokeWidth="1.6" />
          <ellipse cx="24" cy="30" rx="8.5" ry="6.5" fill="#F5EFE6" />
          <circle cx="19" cy="24" r="1.8" fill="#141413" />
          <circle cx="29" cy="24" r="1.8" fill="#141413" />
          <ellipse cx="24" cy="28" rx="2.2" ry="1.5" fill="#141413" />
          <path d="M21 31.5C22.5 33 25.5 33 27 31.5" stroke="#141413" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
      {avatar === 'panda' && (
        <g>
          <circle cx="14.5" cy="16" r="4.2" fill="#181817" />
          <circle cx="33.5" cy="16" r="4.2" fill="#181817" />
          <circle cx="24" cy="26" r="11.5" fill="#EAE7DF" stroke="#141413" strokeWidth="1.6" />
          <ellipse cx="19" cy="25" rx="3.2" ry="3.8" transform="rotate(-15 19 25)" fill="#181817" />
          <ellipse cx="29" cy="25" rx="3.2" ry="3.8" transform="rotate(15 29 25)" fill="#181817" />
          <circle cx="19.3" cy="24.4" r="1.1" fill="#EAE7DF" />
          <circle cx="28.7" cy="24.4" r="1.1" fill="#EAE7DF" />
          <ellipse cx="24" cy="29.5" rx="2.1" ry="1.4" fill="#181817" />
        </g>
      )}
      {avatar === 'frog' && (
        <g>
          <circle cx="17" cy="17.5" r="4.5" fill="#5DB882" stroke="#141413" strokeWidth="1.6" />
          <circle cx="31" cy="17.5" r="4.5" fill="#5DB882" stroke="#141413" strokeWidth="1.6" />
          <ellipse cx="24" cy="27.5" rx="12.5" ry="9.5" fill="#3F9A66" stroke="#141413" strokeWidth="1.6" />
          <circle cx="17" cy="17.5" r="1.8" fill="#141413" />
          <circle cx="31" cy="17.5" r="1.8" fill="#141413" />
          <path d="M17.5 28.5C20 32 28 32 30.5 28.5" stroke="#141413" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="15.5" cy="27" r="1.7" fill="#E07A86" fillOpacity="0.65" />
          <circle cx="32.5" cy="27" r="1.7" fill="#E07A86" fillOpacity="0.65" />
        </g>
      )}
      {avatar === 'rabbit' && (
        <g>
          <rect x="15.5" y="9" width="5.5" height="14" rx="2.8" fill="#F0E3E6" stroke="#141413" strokeWidth="1.5" />
          <rect x="27" y="9" width="5.5" height="14" rx="2.8" fill="#F0E3E6" stroke="#141413" strokeWidth="1.5" />
          <rect x="17.2" y="11.5" width="2.2" height="8" rx="1.1" fill="#D47496" />
          <rect x="28.6" y="11.5" width="2.2" height="8" rx="1.1" fill="#D47496" />
          <circle cx="24" cy="28" r="10.5" fill="#F5ECEE" stroke="#141413" strokeWidth="1.6" />
          <circle cx="20" cy="27" r="1.7" fill="#141413" />
          <circle cx="28" cy="27" r="1.7" fill="#141413" />
          <path d="M22.5 30.5L24 32L25.5 30.5" stroke="#C94F6D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {avatar === 'dragon' && (
        <g>
          <path d="M14 14L19 19L15 21Z" fill="#D9B668" stroke="#141413" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M34 14L29 19L33 21Z" fill="#D9B668" stroke="#141413" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M14 25C14 19 18 16 24 16C30 16 34 19 34 25C34 32 30 36 24 36C18 36 14 32 14 25Z" fill="#C94532" stroke="#141413" strokeWidth="1.6" />
          <path d="M18 30C20 28 28 28 30 30C29 34 26.5 36 24 36C21.5 36 19 34 18 30Z" fill="#EBD8A7" />
          <circle cx="19.5" cy="24" r="2" fill="#F2DC9B" stroke="#141413" strokeWidth="1.2" />
          <circle cx="28.5" cy="24" r="2" fill="#F2DC9B" stroke="#141413" strokeWidth="1.2" />
          <circle cx="19.5" cy="24" r="0.9" fill="#141413" />
          <circle cx="28.5" cy="24" r="0.9" fill="#141413" />
        </g>
      )}
    </svg>
  );
}

export function ChoiceShapeIcon({
  index,
  size = 16,
  className = '',
}: {
  index: 0 | 1 | 2 | 3;
  size?: number;
  className?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      {index === 0 && <path d="M12 4L20 12L12 20L4 12L12 4Z" fill="currentColor" />}
      {index === 1 && <path d="M12 5L20 19H4L12 5Z" fill="currentColor" />}
      {index === 2 && <circle cx="12" cy="12" r="7.5" fill="currentColor" />}
      {index === 3 && <rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" />}
    </svg>
  );
}

/** Minimal geometric monogram crest for ประลองปัญญา */
export function StudioCrest({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="10"
        fill="#1C1C1A"
        stroke="#3A3A34"
        strokeWidth="1.5"
      />
      <path
        d="M24 10L28.2 19.8L38 24L28.2 28.2L24 38L19.8 28.2L10 24L19.8 19.8L24 10Z"
        fill="#E05236"
      />
      <circle cx="24" cy="24" r="3.4" fill="#141413" />
    </svg>
  );
}

export function TitleEmblem() {
  return (
    <div className="flex items-center gap-4">
      <StudioCrest size={52} />
      <div className="min-w-0">
        <div className="font-mono-nums text-[11px] font-medium uppercase tracking-[0.18em] text-[#9C998F] whitespace-nowrap">
          PRALONG PANYA
        </div>
        <h1 className="mt-0.5 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#EAE7DF] leading-[1.08]">
          ประลองปัญญา
        </h1>
      </div>
    </div>
  );
}
