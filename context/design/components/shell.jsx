// Shell: TopBar, Sidebar, RightRail cards

const WernherLogo = ({ size = 22 }) => (
  <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2, fontSize: size, fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--color-text)' }}>
    <span>wernher</span>
    <span style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--color-accent-500)', display: 'inline-block', marginLeft: 1, transform: 'translateY(-2px)' }}/>
  </div>
);

const TopBar = ({ active = 'feed' }) => (
  <div style={{
    height: 64, background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)',
    display: 'flex', alignItems: 'center', padding: '0 24px', gap: 24, position: 'sticky', top: 0, zIndex: 10,
  }}>
    <div style={{ width: 216, display: 'flex', alignItems: 'center' }}>
      <WernherLogo/>
    </div>
    <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
      <div style={{
        width: 440, height: 40, borderRadius: 999, background: 'var(--color-surface-muted)',
        display: 'flex', alignItems: 'center', padding: '0 14px', gap: 10,
        color: 'var(--color-text-subtle)',
      }}>
        <Icons.search size={18}/>
        <span style={{ fontSize: 14 }}>Search branches, posts, people…</span>
        <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, padding: '2px 6px', borderRadius: 6, background: '#fff', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>⌘ K</span>
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <button style={{ width: 40, height: 40, borderRadius: 999, display: 'grid', placeItems: 'center', color: 'var(--color-text-muted)', position: 'relative' }}>
        <Icons.bell size={22}/>
        <span style={{ position: 'absolute', top: 9, right: 9, width: 8, height: 8, borderRadius: 999, background: 'var(--color-accent-500)', border: '2px solid #fff' }}/>
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 10px 4px 4px', borderRadius: 999, background: 'var(--color-surface-muted)' }}>
        <UserAvatar name="Alikhan B." size={32}/>
        <Icons.chevDown size={16} style={{ color: 'var(--color-text-muted)' }}/>
      </div>
    </div>
  </div>
);

const NavItem = ({ icon, label, active, badge }) => (
  <div style={{
    position: 'relative', height: 44, borderRadius: 12, padding: '0 12px',
    display: 'flex', alignItems: 'center', gap: 12,
    background: active ? 'var(--color-accent-50)' : 'transparent',
    color: active ? 'var(--color-accent-500)' : 'var(--color-text)',
    fontWeight: active ? 600 : 500, fontSize: 14,
  }}>
    {active && <span style={{ position: 'absolute', left: -3, top: 10, bottom: 10, width: 3, borderRadius: 999, background: 'var(--color-accent-500)' }}/>}
    {icon}
    <span>{label}</span>
    {badge && <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 999, background: active ? '#fff' : 'var(--color-surface-muted)', color: active ? 'var(--color-accent-500)' : 'var(--color-text-muted)' }}>{badge}</span>}
  </div>
);

const Sidebar = ({ active = 'home' }) => (
  <div style={{ width: 240, padding: '24px 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
    <NavItem icon={<Icons.home size={22}/>} label="Home" active={active === 'home'}/>
    <NavItem icon={<Icons.compass size={22}/>} label="Explore" active={active === 'explore'}/>
    <NavItem icon={<Icons.branch size={22}/>} label="Branches" active={active === 'branches'}/>
    <NavItem icon={<Icons.bell size={22}/>} label="Notifications" badge="3"/>
    <NavItem icon={<Icons.user size={22}/>} label="Profile" active={active === 'profile'}/>

    <div style={{ height: 1, background: 'var(--color-border)', margin: '16px 8px' }}/>

    <div style={{ padding: '0 12px 8px', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--color-text-subtle)', textTransform: 'uppercase' }}>My branches</div>
    {BRANCHES.filter(b => b.is_subscribed).slice(0, 5).map(b => (
      <div key={b.slug} style={{ height: 40, borderRadius: 10, padding: '0 12px', display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: 'var(--color-text)' }}>
        <BranchAvatar slug={b.slug} name={b.name} size={24} official={b.is_official}/>
        <span>{b.name}</span>
        {b.is_official && <span style={{ color: 'var(--color-accent-500)', display: 'inline-flex' }}><Icons.checkBadge size={12}/></span>}
      </div>
    ))}

    <div style={{ padding: '16px 8px 0' }}>
      <Button variant="secondary" size="md" full leading={<Icons.plus size={16}/>}>New branch</Button>
    </div>
  </div>
);

const RightRailCard = ({ title, action, children }) => (
  <div style={{ background: 'var(--color-surface)', borderRadius: 16, padding: 20, boxShadow: 'var(--shadow-sm)', marginBottom: 16 }}>
    {title && (
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: '-0.01em' }}>{title}</div>
        {action && <div style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--color-accent-500)', fontWeight: 500 }}>{action}</div>}
      </div>
    )}
    {children}
  </div>
);

const PopularBranchesCard = () => (
  <RightRailCard title="Popular branches" action="See all">
    {BRANCHES.slice(0, 5).map((b, i) => (
      <div key={b.slug} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: i === 0 ? 'none' : '1px solid var(--color-border)' }}>
        <BranchAvatar slug={b.slug} name={b.name} size={36} official={b.is_official}/>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '-0.005em' }}>{b.name}</div>
            {b.is_official && <span style={{ color: 'var(--color-accent-500)', display: 'inline-flex' }}><Icons.checkBadge size={13}/></span>}
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-subtle)' }}>{b.subscribers_count.toLocaleString()} members</div>
        </div>
        {b.is_subscribed
          ? <Button variant="secondary" size="sm">Joined</Button>
          : <Button variant="dark" size="sm">Join</Button>}
      </div>
    ))}
  </RightRailCard>
);

const AboutCard = () => (
  <RightRailCard>
    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>About Wernher</div>
    <div style={{ fontSize: 13, color: 'var(--color-text-muted)', lineHeight: '20px' }}>
      The student network for KBTU. Post in branches, chase the signal, stay anonymous when it matters.
    </div>
    <div style={{ display: 'flex', gap: 12, marginTop: 12, fontSize: 12, color: 'var(--color-text-subtle)' }}>
      <span>About</span><span>·</span><span>Rules</span><span>·</span><span>Privacy</span>
    </div>
    <div style={{ marginTop: 12, fontSize: 12, color: 'var(--color-text-subtle)' }}>© KBTU 2026</div>
  </RightRailCard>
);

Object.assign(window, { WernherLogo, TopBar, Sidebar, RightRailCard, PopularBranchesCard, AboutCard, NavItem });
