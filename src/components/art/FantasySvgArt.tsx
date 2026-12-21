import React from 'react';

export type FantasyIconKind =
  | 'scroll'
  | 'scale'
  | 'compass'
  | 'shield'
  | 'flame'
  | 'temple'
  | 'spiral'
  | 'spark'
  | 'telescope'
  | 'grid'
  | 'house'
  | 'crown'
  | 'hourglass'
  | 'matrix'
  | 'hammer'
  | 'crystal'
  | 'starlight'
  | 'tangram'
  | 'door'
  | 'apple'
  | 'pear'
  | 'grape'
  | 'lemon'
  | 'cherry'
  | 'watermelon'
  | 'peach'
  | 'pineapple'
  | 'strawberry'
  | 'kiwi'
  | 'coin'
  | 'weight'
  | 'key'
  | 'rune'
  | 'sword'
  | 'potion'
  | 'gear'
  | 'chess'
  | 'book'
  | 'map';

interface SvgProps {
  className?: string;
}

export const RegionCrestSvg: React.FC<{ realm: 'SUMMATERRAE' | 'AINIGMATON'; className?: string }> = ({
  realm,
  className = 'w-10 h-10',
}) => {
  if (realm === 'SUMMATERRAE') {
    return (
      <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="crestGold" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FDE68A" />
            <stop offset="0.5" stopColor="#F59E0B" />
            <stop offset="1" stopColor="#B45309" />
          </linearGradient>
        </defs>
        <path
          d="M32 4L54 14V31C54 45.5 44.2 55.8 32 60C19.8 55.8 10 45.5 10 31V14L32 4Z"
          fill="#1E293B"
          stroke="url(#crestGold)"
          strokeWidth="2.5"
        />
        <circle cx="32" cy="31" r="14" stroke="url(#crestGold)" strokeWidth="2" />
        <ellipse cx="32" cy="31" rx="14" ry="6" transform="rotate(-25 32 31)" stroke="#FBBF24" strokeWidth="1.6" />
        <ellipse cx="32" cy="31" rx="14" ry="6" transform="rotate(25 32 31)" stroke="#38BDF8" strokeWidth="1.4" />
        <circle cx="32" cy="31" r="3.5" fill="#FDE68A" />
        <path d="M23 18L32 11L41 18" stroke="url(#crestGold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="crestCyan" x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A5F3FC" />
          <stop offset="0.5" stopColor="#06B6D4" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        fill="#0F172A"
        stroke="url(#crestCyan)"
        strokeWidth="2.5"
      />
      <rect x="20" y="20" width="24" height="24" rx="3" stroke="url(#crestCyan)" strokeWidth="1.8" />
      <path d="M26 20V38H38V26H31V32" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="2.8" fill="#22D3EE" />
      <path d="M16 18L32 10L48 18" stroke="#67E8F9" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
};

export const ChapterCrestSvg: React.FC<{ chapter: 'numeralia' | 'arithmos' | 'enigmora'; className?: string }> = ({
  chapter,
  className = 'w-10 h-10',
}) => {
  if (chapter === 'numeralia') {
    return (
      <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#1C291E" stroke="#10B981" strokeWidth="2.2" />
        <path d="M18 42H46M21 22H43M24 22V42M32 22V42M40 22V42" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="28" r="2.6" fill="#34D399" />
        <circle cx="32" cy="35" r="2.6" fill="#FDE68A" />
        <circle cx="40" cy="28" r="2.6" fill="#34D399" />
        <path d="M26 16L32 11L38 16" stroke="#A7F3D0" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (chapter === 'arithmos') {
    return (
      <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#0F2933" stroke="#06B6D4" strokeWidth="2.2" />
        <path d="M32 14V48M18 24H46" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18 24L13 35H23L18 24Z" fill="#22D3EE" fillOpacity="0.25" stroke="#67E8F9" strokeWidth="1.8" />
        <path d="M46 24L41 35H51L46 24Z" fill="#22D3EE" fillOpacity="0.25" stroke="#67E8F9" strokeWidth="1.8" />
        <path d="M24 48H40" stroke="#FBBF24" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="32" cy="14" r="3" fill="#FDE68A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#1E1B3A" stroke="#A855F7" strokeWidth="2.2" />
      <polygon points="32,12 46,32 32,52 18,32" fill="#6366F1" fillOpacity="0.25" stroke="#C084FC" strokeWidth="2" />
      <polygon points="32,20 40,32 32,44 24,32" stroke="#FDE68A" strokeWidth="1.8" />
      <circle cx="32" cy="32" r="3" fill="#FBBF24" />
      <circle cx="16" cy="20" r="1.5" fill="#E9D5FF" />
      <circle cx="48" cy="44" r="1.5" fill="#E9D5FF" />
    </svg>
  );
};

export const LogicItemSvg: React.FC<{ kind: string; className?: string }> = ({
  kind,
  className = 'w-8 h-8',
}) => {
  const k = kind.toLowerCase();
  if (k.includes('mel') || k === 'apple' || k === '🍎') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M24 12C20 11 13 13 12 22C11 31 17 40 22 40C23.5 40 24 39 24 39C24 39 24.5 40 26 40C31 40 37 31 36 22C35 13 28 11 24 12Z" fill="#EF4444" stroke="#FCA5A5" strokeWidth="1.8" />
        <path d="M24 12C24 8 27 6 30 6" stroke="#A16207" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M25 9C28 7 32 8 33 11C30 13 26 12 25 9Z" fill="#22C55E" />
      </svg>
    );
  }
  if (k.includes('per') || k === 'pear' || k === '🍐') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M24 10C20 10 18 16 17 21C15 26 12 29 14 35C16 40 32 40 34 35C36 29 33 26 31 21C30 16 28 10 24 10Z" fill="#A3E635" stroke="#D9F99D" strokeWidth="1.8" />
        <path d="M24 10V6" stroke="#92400E" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes('uva') || k.includes('grape') || k === '🍇') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M24 8V14" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="18" cy="20" r="5" fill="#9333EA" stroke="#D8B4FE" strokeWidth="1.4" />
        <circle cx="29" cy="20" r="5" fill="#9333EA" stroke="#D8B4FE" strokeWidth="1.4" />
        <circle cx="24" cy="26" r="5" fill="#7E22CE" stroke="#D8B4FE" strokeWidth="1.4" />
        <circle cx="19" cy="31" r="4.5" fill="#7E22CE" stroke="#D8B4FE" strokeWidth="1.4" />
        <circle cx="29" cy="31" r="4.5" fill="#7E22CE" stroke="#D8B4FE" strokeWidth="1.4" />
        <circle cx="24" cy="37" r="4.5" fill="#6B21A8" stroke="#D8B4FE" strokeWidth="1.4" />
      </svg>
    );
  }
  if (k.includes('limon') || k === 'lemon' || k === '🍋') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="24" rx="15" ry="11" transform="rotate(-20 24 24)" fill="#FACC15" stroke="#FEF08A" strokeWidth="1.8" />
        <circle cx="11" cy="29" r="2" fill="#EAB308" />
        <circle cx="37" cy="19" r="2" fill="#EAB308" />
      </svg>
    );
  }
  if (k.includes('cilieg') || k === 'cherry' || k === '🍒') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M17 30C18 20 24 12 27 8M31 32C30 22 27 14 27 8" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
        <circle cx="16" cy="33" r="7" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.6" />
        <circle cx="32" cy="34" r="7" fill="#B91C1C" stroke="#FCA5A5" strokeWidth="1.6" />
      </svg>
    );
  }
  if (k.includes('cocomero') || k.includes('anguria') || k === 'watermelon' || k === '🍉') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M8 20C8 31 15 38 24 38C33 38 40 31 40 20H8Z" fill="#16A34A" />
        <path d="M11 20C11 29 17 35 24 35C31 35 37 29 37 20H11Z" fill="#EF4444" />
        <circle cx="20" cy="26" r="1.4" fill="#0F172A" />
        <circle cx="25" cy="29" r="1.4" fill="#0F172A" />
        <circle cx="29" cy="25" r="1.4" fill="#0F172A" />
      </svg>
    );
  }
  if (k.includes('ananas') || k === 'pineapple' || k === '🍍') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M24 6L20 15H28L24 6ZM17 9L21 16H27L31 9" stroke="#22C55E" strokeWidth="2" fill="#16A34A" />
        <rect x="15" y="16" width="18" height="24" rx="8" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.6" />
        <path d="M16 24L32 32M16 32L32 24" stroke="#B45309" strokeWidth="1.4" />
      </svg>
    );
  }
  if (k.includes('fragol') || k === 'strawberry' || k === '🍓') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M24 40C17 36 12 27 14 19C16 14 32 14 34 19C36 27 31 36 24 40Z" fill="#E11D48" stroke="#FDA4AF" strokeWidth="1.6" />
        <path d="M17 15L24 10L31 15" stroke="#22C55E" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="20" cy="23" r="1.2" fill="#FEF08A" />
        <circle cx="27" cy="24" r="1.2" fill="#FEF08A" />
        <circle cx="24" cy="31" r="1.2" fill="#FEF08A" />
      </svg>
    );
  }
  if (k.includes('aranc') || k.includes('pesca') || k === '🍊' || k === '🍑') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <circle cx="24" cy="26" r="13" fill="#F97316" stroke="#FDBA74" strokeWidth="1.8" />
        <path d="M24 13C26 9 30 9 32 11" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes('gem') || k.includes('cristal') || k.includes('diam') || k === '💎' || k === 'crystal') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <polygon points="15,12 33,12 41,22 24,41 7,22" fill="#06B6D4" stroke="#A5F3FC" strokeWidth="1.8" />
        <path d="M7 22H41M15 12L20 22L24 41L28 22L33 12" stroke="#CFFAFE" strokeWidth="1.4" />
      </svg>
    );
  }
  if (k.includes('monet') || k.includes('oro') || k.includes('coin') || k === '🪙') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="14" fill="#EAB308" stroke="#FEF08A" strokeWidth="2" />
        <circle cx="24" cy="24" r="9.5" stroke="#B45309" strokeWidth="1.5" strokeDasharray="3 2" />
        <path d="M24 17V31M20 21H28" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes('pes') || k.includes('cube') || k.includes('blocc') || k.includes('matt') || k === '🧱' || k === '📦') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <polygon points="24,8 39,16 39,33 24,41 9,33 9,16" fill="#6366F1" fillOpacity="0.3" stroke="#A5B4FC" strokeWidth="2" />
        <path d="M24 8V25M9 16L24 25L39 16M24 25V41" stroke="#C7D2FE" strokeWidth="1.6" />
      </svg>
    );
  }
  if (k.includes('key') || k.includes('chiav') || k === '🔑' || k === '🗝️') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <circle cx="16" cy="24" r="7" stroke="#FBBF24" strokeWidth="2.5" fill="#78350F" fillOpacity="0.4" />
        <path d="M23 24H40M34 24V31M39 24V29" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes('crown') || k.includes('coron') || k === '👑') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M8 34L11 16L20 24L24 12L28 24L37 16L40 34H8Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" strokeLinejoin="round" />
        <rect x="10" y="34" width="28" height="5" rx="2" fill="#B45309" stroke="#FDE68A" strokeWidth="1.5" />
      </svg>
    );
  }
  if (k.includes('anfor') || k.includes('amphora') || k === '🏺') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M19 10H29L27 16C33 19 35 28 30 37H18C13 28 15 19 21 16L19 10Z" fill="#D97706" stroke="#FDE68A" strokeWidth="1.8" />
        <path d="M19 15C13 15 13 22 16 24M29 15C35 15 35 22 32 24" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes('rune') || k.includes('spark') || k === '✨' || k === '🔮') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <polygon points="24,6 38,24 24,42 10,24" fill="#7C3AED" fillOpacity="0.35" stroke="#C4B5FD" strokeWidth="2" />
        <path d="M24 14V34M17 21L24 14L31 21" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes('shield') || k === '🛡️') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
        <path d="M24 6L39 12V24C39 33 32 39 24 42C16 39 9 33 9 24V12L24 6Z" fill="#3B82F6" fillOpacity="0.28" stroke="#93C5FD" strokeWidth="2" />
        <path d="M24 13V34M16 22H32" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  // Default geometric orb / star relic
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="14" fill="#334155" stroke="#38BDF8" strokeWidth="2" />
      <polygon points="24,13 27,21 35,21 29,26 31,34 24,29 17,34 19,26 13,21 21,21" fill="#FBBF24" />
    </svg>
  );
};

export const NpcPortraitSvg: React.FC<{ territoryId: string; accentColor?: string; className?: string }> = ({
  territoryId,
  accentColor = '#F59E0B',
  className = 'w-12 h-12',
}) => {
  const id = territoryId.toLowerCase();
  const variant = id.includes('frazioni') || id.includes('fractionum')
    ? 'monk'
    : id.includes('geom') || id.includes('planities') || id.includes('pitag') || id.includes('pythag')
    ? 'geometer'
    : id.includes('propor') || id.includes('proportion') || id.includes('merc') || id.includes('libra')
    ? 'merchant'
    : id.includes('equaz') || id.includes('aequat') || id.includes('codic') || id.includes('crypt')
    ? 'oracle'
    : id.includes('cartes') || id.includes('solid') || id.includes('pixel')
    ? 'astronomer'
    : 'philosopher';

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="14" fill="#0F172A" stroke={accentColor} strokeWidth="2" />
      <circle cx="32" cy="26" r="12" fill="#FDE68A" fillOpacity="0.22" stroke="#FCD34D" strokeWidth="1.6" />
      <path d="M14 54C16 42 23 38 32 38C41 38 48 42 50 54" fill={accentColor} fillOpacity="0.28" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="28" cy="25" r="1.6" fill="#F8FAFC" />
      <circle cx="36" cy="25" r="1.6" fill="#F8FAFC" />
      <path d="M28 31C30 33 34 33 36 31" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
      {variant === 'geometer' && <path d="M44 14L54 28H44V14Z" stroke="#38BDF8" strokeWidth="1.8" />}
      {variant === 'merchant' && <path d="M16 14H48M32 10V18" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />}
      {variant === 'oracle' && <circle cx="32" cy="14" r="4" stroke="#C084FC" strokeWidth="1.8" />}
      {variant === 'astronomer' && (
        <>
          <circle cx="16" cy="16" r="2" fill="#67E8F9" />
          <circle cx="48" cy="16" r="2.2" fill="#FDE68A" />
        </>
      )}
      {variant === 'monk' && <path d="M21 20C24 14 40 14 43 20" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />}
      {variant === 'philosopher' && <path d="M24 35L32 42L40 35" stroke="#E2E8F0" strokeWidth="1.6" strokeLinecap="round" />}
    </svg>
  );
};

const LOGIC_INDEX_KEYS = [
  'seq',
  'matrix',
  'eq',
  'balance',
  'magic',
  'match',
  'code',
  'sudoku',
  'nonogram',
  'tangram',
  'houses',
  'labyrinth',
];

export const TerritoryGlyphSvg: React.FC<{ id?: string; index?: number; color?: string; className?: string }> = ({
  id,
  index,
  color = '#F59E0B',
  className = 'w-6 h-6',
}) => {
  const k = (id ?? (index !== undefined ? LOGIC_INDEX_KEYS[(index - 1 + LOGIC_INDEX_KEYS.length) % LOGIC_INDEX_KEYS.length] : '')).toLowerCase();
  if (k.includes('seq') || k.includes('calcul')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="3" stroke={color} strokeWidth="2" />
        <path d="M7 9H17M7 13H12M7 16H15" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes('frac') || k.includes('prop')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" />
        <path d="M12 3V12L19 16" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes('geom') || k.includes('pitag') || k.includes('pyth') || k.includes('tangram') || k.includes('solid')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <polygon points="12,3 21,19 3,19" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        <circle cx="12" cy="14" r="2.2" fill={color} />
      </svg>
    );
  }
  if (k.includes('labyr') || k.includes('maze')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="2" stroke={color} strokeWidth="2" />
        <path d="M8 3V14H16V8H11" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <polygon points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
};
