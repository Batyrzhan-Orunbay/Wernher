// Reusable primitives: icons, avatar, chip, button, branchchip, votepill

// --- Lucide-style inline icons (stroke 1.75) ---
const Icon = ({ d, size = 20, fill = 'none', strokeWidth = 1.75, children, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor"
       strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={style}>
    {d ? <path d={d} /> : children}
  </svg>
);

const Icons = {
  home: (p) => <Icon {...p}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></Icon>,
  compass: (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5.5-5.5 2 2-5.5z"/></Icon>,
  branch: (p) => <Icon {...p}><circle cx="6" cy="6" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="8" r="2.2"/><path d="M6 8.2v7.6"/><path d="M16 9.5c-3 1.5-6 2-10 2"/></Icon>,
  bell: (p) => <Icon {...p}><path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 20a2 2 0 0 0 4 0"/></Icon>,
  user: (p) => <Icon {...p}><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-3.5 4-5 7-5s6 1.5 7 5"/></Icon>,
  plus: (p) => <Icon {...p}><path d="M12 5v14M5 12h14"/></Icon>,
  search: (p) => <Icon {...p}><circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.5-3.5"/></Icon>,
  chevUp: (p) => <Icon {...p}><path d="m6 14 6-6 6 6"/></Icon>,
  chevDown: (p) => <Icon {...p}><path d="m6 10 6 6 6-6"/></Icon>,
  chevRight: (p) => <Icon {...p}><path d="m9 6 6 6-6 6"/></Icon>,
  message: (p) => <Icon {...p}><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5V15a1.5 1.5 0 0 1-1.5 1.5H10l-4 3.5v-3.5H5.5A1.5 1.5 0 0 1 4 15z"/></Icon>,
  share: (p) => <Icon {...p}><path d="M8 12 16 6"/><path d="M8 12l8 6"/><circle cx="6" cy="12" r="2.2"/><circle cx="18" cy="5" r="2.2"/><circle cx="18" cy="19" r="2.2"/></Icon>,
  more: (p) => <Icon {...p}><circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor" stroke="none"/></Icon>,
  mask: (p) => <Icon {...p}><path d="M4 8c0-1 1-2 3-2 3 0 3.5 1.5 5 1.5S14 6 17 6c2 0 3 1 3 2v3c0 4-4 7-8 7s-8-3-8-7z"/><circle cx="8.5" cy="11" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="11" r="1.1" fill="currentColor" stroke="none"/></Icon>,
  check: (p) => <Icon {...p} strokeWidth={2.25}><path d="m5 12 5 5 9-10"/></Icon>,
  checkBadge: (p) => <Icon {...p} fill="currentColor" strokeWidth={0}>
    <path d="M12 2.5c.7-.7 1.9-.7 2.6 0l1.1 1.1c.3.3.8.5 1.2.5h1.6c1 0 1.8.8 1.8 1.8v1.6c0 .5.2.9.5 1.2l1.1 1.1c.7.7.7 1.9 0 2.6l-1.1 1.1c-.3.3-.5.8-.5 1.2v1.6c0 1-.8 1.8-1.8 1.8h-1.6c-.5 0-.9.2-1.2.5l-1.1 1.1c-.7.7-1.9.7-2.6 0l-1.1-1.1c-.3-.3-.8-.5-1.2-.5H7.1c-1 0-1.8-.8-1.8-1.8v-1.6c0-.5-.2-.9-.5-1.2L3.6 13c-.7-.7-.7-1.9 0-2.6l1.1-1.1c.3-.3.5-.8.5-1.2V6.5c0-1 .8-1.8 1.8-1.8h1.6c.5 0 .9-.2 1.2-.5z"/>
    <path d="m8.5 12 2.3 2.3L15.5 9.5" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
  </Icon>,
  bookmark: (p) => <Icon {...p}><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></Icon>,
  logout: (p) => <Icon {...p}><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="m16 8 4 4-4 4"/><path d="M20 12H10"/></Icon>,
  settings: (p) => <Icon {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.5 1.5 0 0 0 .3 1.6l.1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.5 1.5 0 0 0-1.6-.3 1.5 1.5 0 0 0-.9 1.4V20a1.8 1.8 0 0 1-3.6 0v-.1a1.5 1.5 0 0 0-1-1.4 1.5 1.5 0 0 0-1.6.3l-.1.1A1.8 1.8 0 1 1 4.8 16.4l.1-.1a1.5 1.5 0 0 0 .3-1.6 1.5 1.5 0 0 0-1.4-.9H3.7a1.8 1.8 0 1 1 0-3.6h.1a1.5 1.5 0 0 0 1.4-1 1.5 1.5 0 0 0-.3-1.6l-.1-.1A1.8 1.8 0 1 1 7.3 5l.1.1a1.5 1.5 0 0 0 1.6.3h.1a1.5 1.5 0 0 0 .9-1.4V3.8a1.8 1.8 0 1 1 3.6 0v.1a1.5 1.5 0 0 0 .9 1.4 1.5 1.5 0 0 0 1.6-.3l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.5 1.5 0 0 0-.3 1.6v.1a1.5 1.5 0 0 0 1.4.9h.1a1.8 1.8 0 1 1 0 3.6h-.1a1.5 1.5 0 0 0-1.4.9z"/></Icon>,
  flame: (p) => <Icon {...p}><path d="M12 3s4 4 4 8a4 4 0 0 1-8 0c0-1 .3-1.8.8-2.5C9.5 9 10 7 10 6c0 0 1 1 2 1 0-1-.5-2 0-4z"/></Icon>,
  clock: (p) => <Icon {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></Icon>,
  sparkle: (p) => <Icon {...p}><path d="M12 4v4"/><path d="M12 16v4"/><path d="M4 12h4"/><path d="M16 12h4"/><path d="m6.5 6.5 2.5 2.5"/><path d="m15 15 2.5 2.5"/><path d="m17.5 6.5-2.5 2.5"/><path d="m9 15-2.5 2.5"/></Icon>,
  bars: (p) => <Icon {...p}><path d="M4 6h16"/><path d="M4 12h10"/><path d="M4 18h16"/></Icon>,
};

// --- Branch avatar (monogram on gradient) ---
const BranchAvatar = ({ slug, name, size = 40, official = false }) => {
  const letter = (name || slug || '?')[0].toUpperCase();
  // deterministic hue from slug
  const hash = [...(slug || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const hue = hash % 360;
  const bg = official
    ? 'linear-gradient(135deg, #EEF3FF 0%, #DCE6FF 100%)'
    : `linear-gradient(135deg, hsl(${hue} 60% 95%) 0%, hsl(${hue} 55% 88%) 100%)`;
  const fg = official ? '#3B6CF6' : `hsl(${hue} 55% 38%)`;
  return (
    <div style={{
      width: size, height: size, borderRadius: 999, background: bg, color: fg,
      display: 'grid', placeItems: 'center', fontWeight: 700,
      fontSize: size * 0.42, flexShrink: 0,
      letterSpacing: '-0.02em',
    }}>{letter}</div>
  );
};

// --- User avatar (initials on muted) ---
const UserAvatar = ({ name, size = 36, anon = false }) => {
  if (anon) {
    return (
      <div style={{
        width: size, height: size, borderRadius: 999,
        background: 'var(--color-surface-muted)', color: 'var(--color-text-muted)',
        display: 'grid', placeItems: 'center', flexShrink: 0,
      }}>
        <Icons.mask size={size * 0.55}/>
      </div>
    );
  }
  const initials = (name || 'U').split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: 999,
      background: 'var(--color-surface-muted)', color: 'var(--color-text-muted)',
      display: 'grid', placeItems: 'center', fontWeight: 600,
      fontSize: size * 0.38, flexShrink: 0, letterSpacing: '-0.01em',
    }}>{initials}</div>
  );
};

// --- Button ---
const Button = ({ variant = 'primary', size = 'md', children, leading, trailing, full, onClick, style }) => {
  const sizes = {
    sm: { h: 32, px: 14, fs: 13 },
    md: { h: 40, px: 20, fs: 14 },
    lg: { h: 48, px: 24, fs: 15 },
  }[size];
  const variants = {
    primary: { bg: 'var(--color-accent-500)', color: '#fff', border: 'none' },
    secondary: { bg: '#fff', color: 'var(--color-accent-500)', border: '1.5px solid var(--color-accent-200)' },
    ghost: { bg: 'transparent', color: 'var(--color-text)', border: 'none' },
    danger: { bg: '#fff', color: 'var(--color-danger)', border: '1.5px solid transparent' },
    dark: { bg: 'var(--color-text)', color: '#fff', border: 'none' },
  }[variant];
  return (
    <button onClick={onClick} style={{
      height: sizes.h, padding: `0 ${sizes.px}px`, fontSize: sizes.fs,
      fontWeight: 600, borderRadius: 999,
      background: variants.bg, color: variants.color, border: variants.border,
      display: 'inline-flex', alignItems: 'center', gap: 8, width: full ? '100%' : undefined,
      justifyContent: 'center', letterSpacing: '-0.005em',
      transition: 'all 150ms var(--ease-out)',
      ...style,
    }}>
      {leading}
      {children}
      {trailing}
    </button>
  );
};

// --- BranchChip ---
const BranchChip = ({ branch, onClick }) => {
  return (
    <button onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      height: 24, padding: '2px 10px 2px 3px',
      borderRadius: 999, background: 'var(--color-surface-muted)',
      fontSize: 13, fontWeight: 500, color: 'var(--color-text)',
    }}>
      <BranchAvatar slug={branch.slug} name={branch.name} size={20} official={branch.is_official}/>
      <span>{branch.name}</span>
      {branch.is_official && (
        <span style={{ color: 'var(--color-accent-500)', display: 'inline-flex' }}>
          <Icons.checkBadge size={13}/>
        </span>
      )}
    </button>
  );
};

// --- Chip (sort / filter) ---
const Chip = ({ active, children, onClick, leading }) => (
  <button onClick={onClick} style={{
    height: 32, padding: '0 14px', borderRadius: 999, fontSize: 13, fontWeight: 500,
    background: active ? 'var(--color-accent-500)' : 'var(--color-surface)',
    color: active ? '#fff' : 'var(--color-text)',
    border: active ? 'none' : '1px solid var(--color-border)',
    display: 'inline-flex', alignItems: 'center', gap: 6,
  }}>{leading}{children}</button>
);

// --- VotePill (vertical) ---
const VotePill = ({ score, myVote = 0, onVote }) => {
  const up = myVote === 1;
  const dn = myVote === -1;
  const color = up ? 'var(--color-accent-500)' : dn ? 'var(--color-danger)' : 'var(--color-text-muted)';
  const bg = up ? 'var(--color-accent-50)' : dn ? 'var(--color-danger-bg)' : 'var(--color-surface-muted)';
  return (
    <div style={{
      width: 44, display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '8px 0', borderRadius: 999, background: bg, color, flexShrink: 0,
      gap: 2,
    }}>
      <button onClick={() => onVote && onVote(up ? 0 : 1)} style={{ display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: 999 }}>
        <Icons.chevUp size={20} fill={up ? 'currentColor' : 'none'} strokeWidth={up ? 2.25 : 1.75}/>
      </button>
      <div style={{ fontSize: 14, fontWeight: 600, color, fontVariantNumeric: 'tabular-nums' }}>
        {score > 999 ? `${(score/1000).toFixed(1)}k` : score}
      </div>
      <button onClick={() => onVote && onVote(dn ? 0 : -1)} style={{ display: 'grid', placeItems: 'center', width: 28, height: 28, borderRadius: 999 }}>
        <Icons.chevDown size={20} fill={dn ? 'currentColor' : 'none'} strokeWidth={dn ? 2.25 : 1.75}/>
      </button>
    </div>
  );
};

// --- VotePill horizontal (comments) ---
const VoteInline = ({ score, myVote = 0, onVote, small = true }) => {
  const up = myVote === 1, dn = myVote === -1;
  const color = up ? 'var(--color-accent-500)' : dn ? 'var(--color-danger)' : 'var(--color-text-muted)';
  const bg = up ? 'var(--color-accent-50)' : dn ? 'var(--color-danger-bg)' : 'var(--color-surface-muted)';
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 2, padding: '2px 4px',
      borderRadius: 999, background: bg, color, height: 28,
    }}>
      <button onClick={() => onVote && onVote(up ? 0 : 1)} style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', borderRadius: 999 }}>
        <Icons.chevUp size={16} fill={up ? 'currentColor' : 'none'} strokeWidth={up ? 2.25 : 1.75}/>
      </button>
      <span style={{ fontSize: 12, fontWeight: 600, minWidth: 12, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{score}</span>
      <button onClick={() => onVote && onVote(dn ? 0 : -1)} style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', borderRadius: 999 }}>
        <Icons.chevDown size={16} fill={dn ? 'currentColor' : 'none'} strokeWidth={dn ? 2.25 : 1.75}/>
      </button>
    </div>
  );
};

// Expose globals
Object.assign(window, {
  Icons, BranchAvatar, UserAvatar, Button, BranchChip, Chip, VotePill, VoteInline,
});
