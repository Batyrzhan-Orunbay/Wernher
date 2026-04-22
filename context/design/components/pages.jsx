// The actual page screens, rendered inside artboards

const PageChrome = ({ sidebarActive, children, rightRail }) => (
  <div className="w-app" style={{ background: 'var(--color-bg)', minHeight: '100%' }}>
    <TopBar/>
    <div style={{ maxWidth: 1240, margin: '0 auto', display: 'flex', gap: 24, padding: '0 24px', alignItems: 'flex-start' }}>
      <div style={{ width: 240, position: 'sticky', top: 64, flexShrink: 0 }}>
        <Sidebar active={sidebarActive}/>
      </div>
      <main style={{ flex: 1, minWidth: 0, padding: '24px 0' }}>
        {children}
      </main>
      <aside style={{ width: 300, flexShrink: 0, padding: '24px 0' }}>
        {rightRail}
      </aside>
    </div>
  </div>
);

// ---- Feed ----
const FeedPage = () => {
  const [tab, setTab] = React.useState('following');
  return (
    <PageChrome sidebarActive="home" rightRail={<><PopularBranchesCard/><AboutCard/></>}>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <Composer/>
        <FeedTabs active={tab} onChange={setTab}/>
        {POSTS.map(p => <PostCard key={p.id} post={p}/>)}
      </div>
    </PageChrome>
  );
};

// ---- Branch page ----
const BranchInfoCard = ({ branch }) => (
  <RightRailCard>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
      <BranchAvatar slug={branch.slug} name={branch.name} size={40} official={branch.is_official}/>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em' }}>{branch.name}</div>
          {branch.is_official && <span style={{ color: 'var(--color-accent-500)' }}><Icons.checkBadge size={14}/></span>}
        </div>
        <div style={{ fontSize: 12, color: 'var(--color-text-subtle)' }}>@{branch.slug}</div>
      </div>
    </div>
    <div style={{ fontSize: 13, color: 'var(--color-text-muted)', lineHeight: '20px', marginBottom: 16 }}>{branch.description}</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16, padding: '12px 0', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em' }}>{(branch.subscribers_count/1000).toFixed(1)}k</div>
        <div style={{ fontSize: 11, color: 'var(--color-text-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Members</div>
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em' }}>{branch.posts_count.toLocaleString()}</div>
        <div style={{ fontSize: 11, color: 'var(--color-text-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Posts</div>
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: '-0.01em' }}>2024</div>
        <div style={{ fontSize: 11, color: 'var(--color-text-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Created</div>
      </div>
    </div>
    <Button variant={branch.is_subscribed ? 'secondary' : 'primary'} size="md" full>
      {branch.is_subscribed ? 'Joined' : 'Join'}
    </Button>
  </RightRailCard>
);

const BranchPage = () => {
  const branch = BRANCHES.find(b => b.slug === 'ml_club');
  const [tab, setTab] = React.useState('posts');
  const branchPosts = POSTS.filter(p => p.branch.slug === 'ml_club').concat(POSTS.slice(0, 2).map(p => ({ ...p, branch })));
  return (
    <PageChrome sidebarActive="branches" rightRail={<BranchInfoCard branch={branch}/>}>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        {/* Branch hero */}
        <div style={{ background: 'var(--color-surface)', borderRadius: 16, padding: 24, boxShadow: 'var(--shadow-sm)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 20 }}>
          <BranchAvatar slug={branch.slug} name={branch.name} size={72}/>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>{branch.name}</h1>
            </div>
            <div style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 8 }}>@{branch.slug}</div>
            <div style={{ fontSize: 13, color: 'var(--color-text-subtle)', fontWeight: 500 }}>
              {branch.subscribers_count.toLocaleString()} members · {branch.posts_count} posts
            </div>
          </div>
          <Button variant="secondary" size="md">Joined</Button>
        </div>

        <FeedTabs active={tab} onChange={setTab}/>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '0 4px 14px' }}>
          <Chip active>Hot</Chip>
          <Chip>New</Chip>
          <Chip>Top</Chip>
        </div>

        {branchPosts.map((p, i) => <PostCard key={i} post={p}/>)}
      </div>
    </PageChrome>
  );
};

// ---- Post detail ----
const PostDetailPage = () => {
  const post = POSTS[0];
  return (
    <PageChrome sidebarActive="home" rightRail={<BranchInfoCard branch={post.branch}/>}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <button style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <Icons.chevRight size={14} style={{ transform: 'rotate(180deg)' }}/> Back to feed
        </button>

        <article style={{ background: 'var(--color-surface)', borderRadius: 16, padding: 28, boxShadow: 'var(--shadow-sm)', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <BranchChip branch={post.branch}/>
            <span style={{ color: 'var(--color-text-subtle)', fontSize: 13 }}>·</span>
            <UserAvatar name={post.author.display_name} size={24}/>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{post.author.display_name}</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>@{post.author.username}</span>
            <span style={{ color: 'var(--color-text-subtle)', fontSize: 13 }}>·</span>
            <span style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>{post.created_at}</span>
            <div style={{ marginLeft: 'auto' }}>
              <button style={{ width: 32, height: 32, borderRadius: 999, display: 'grid', placeItems: 'center', color: 'var(--color-text-muted)' }}><Icons.more size={18}/></button>
            </div>
          </div>

          <h1 style={{ fontSize: 26, lineHeight: '34px', fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 16px' }}>{post.title}</h1>

          <div style={{ fontSize: 16, lineHeight: '26px', color: 'var(--color-text)', marginBottom: 24 }}>
            {post.body}
            <p style={{ marginTop: 12 }}>If you're in C-block between now and the weekend and it breaks again, please add a comment with the exact room — the IT team is monitoring this thread.</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 16, borderTop: '1px solid var(--color-border)' }}>
            <VoteInline score={post.score} myVote={post.my_vote}/>
            <button style={{ height: 32, padding: '0 12px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: 'var(--color-text-muted)', background: 'var(--color-surface-muted)' }}>
              <Icons.message size={16}/><span>{post.comments_count} comments</span>
            </button>
            <button style={{ height: 32, padding: '0 12px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: 'var(--color-text-muted)' }}>
              <Icons.share size={16}/><span>Share</span>
            </button>
            <button style={{ height: 32, padding: '0 12px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: 'var(--color-text-muted)' }}>
              <Icons.bookmark size={16}/><span>Save</span>
            </button>
          </div>
        </article>

        {/* Comment composer */}
        <div style={{ background: 'var(--color-surface)', borderRadius: 16, padding: 20, boxShadow: 'var(--shadow-sm)', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <UserAvatar name="Alikhan B." size={36}/>
            <div style={{ flex: 1 }}>
              <div style={{
                minHeight: 72, padding: 12, border: '1.5px solid var(--color-border)',
                borderRadius: 12, fontSize: 15, color: 'var(--color-text-subtle)',
              }}>Share your thoughts…</div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10, gap: 8 }}>
                <Button variant="ghost" size="sm">Cancel</Button>
                <Button variant="primary" size="sm">Comment</Button>
              </div>
            </div>
          </div>
        </div>

        {/* Comments */}
        <div style={{ background: 'var(--color-surface)', borderRadius: 16, padding: '4px 24px 24px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '20px 0 4px' }}>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{post.comments_count} comments</div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
              <Chip active>Best</Chip>
              <Chip>New</Chip>
              <Chip>Old</Chip>
            </div>
          </div>
          {COMMENTS.map(c => <Comment key={c.id} c={c}/>)}
        </div>
      </div>
    </PageChrome>
  );
};

// ---- Profile ----
const ProfilePage = () => {
  const u = USERS.dina;
  const myPosts = POSTS.filter(p => p.author && p.author.username === u.username).concat([POSTS[0], POSTS[3]]);
  return (
    <PageChrome sidebarActive="profile" rightRail={<PopularBranchesCard/>}>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div style={{ background: 'var(--color-surface)', borderRadius: 16, padding: 28, boxShadow: 'var(--shadow-sm)', marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
            <div style={{ width: 96, height: 96, borderRadius: 999, background: 'linear-gradient(135deg, #EEF3FF, #DCE6FF)', color: 'var(--color-accent-500)', display: 'grid', placeItems: 'center', fontSize: 40, fontWeight: 700, letterSpacing: '-0.02em', flexShrink: 0 }}>D</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 2px' }}>{u.display_name}</h1>
              <div style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 10 }}>@{u.username}</div>
              <div style={{ fontSize: 14, color: 'var(--color-text)', lineHeight: '22px' }}>{u.bio}</div>
            </div>
            <div><Button variant="secondary" size="md">Edit profile</Button></div>
          </div>
          <div style={{ display: 'flex', gap: 24, paddingTop: 16, borderTop: '1px solid var(--color-border)', fontSize: 13, color: 'var(--color-text-muted)' }}>
            <div><span style={{ color: 'var(--color-text)', fontWeight: 600 }}>{u.posts_count}</span> posts</div>
            <div><span style={{ color: 'var(--color-text)', fontWeight: 600 }}>{u.comments_count}</span> comments</div>
            <div>Joined Aug 2024</div>
            <div style={{ marginLeft: 'auto', display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <Icons.sparkle size={14}/> Top 3% in ML Club
            </div>
          </div>
        </div>

        <FeedTabs active="explore" onChange={() => {}}/>
        {myPosts.slice(0, 3).map((p, i) => <PostCard key={i} post={p}/>)}
      </div>
    </PageChrome>
  );
};

// ---- Branches list ----
const BranchesListPage = () => {
  return (
    <PageChrome sidebarActive="branches" rightRail={<AboutCard/>}>
      <div style={{ maxWidth: 660, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 4px' }}>Branches</h1>
            <div style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>Communities on Wernher. Official ones are seeded, the rest are made by students.</div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <Button variant="primary" size="md" leading={<Icons.plus size={16}/>}>New branch</Button>
          </div>
        </div>

        <FeedTabs active="following" onChange={() => {}}/>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {BRANCHES.map(b => (
            <div key={b.slug} style={{ background: 'var(--color-surface)', borderRadius: 16, padding: 18, boxShadow: 'var(--shadow-sm)', display: 'flex', gap: 14 }}>
              <BranchAvatar slug={b.slug} name={b.name} size={44} official={b.is_official}/>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 2 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.005em' }}>{b.name}</div>
                  {b.is_official && <span style={{ color: 'var(--color-accent-500)', display: 'inline-flex' }}><Icons.checkBadge size={13}/></span>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-text-subtle)', marginBottom: 6 }}>@{b.slug} · {(b.subscribers_count).toLocaleString()} members</div>
                <div style={{ fontSize: 13, color: 'var(--color-text-muted)', lineHeight: '18px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 10 }}>{b.description}</div>
                {b.is_subscribed
                  ? <Button variant="secondary" size="sm">Joined</Button>
                  : <Button variant="dark" size="sm">Join</Button>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageChrome>
  );
};

// ---- Auth ----
const AuthPage = () => (
  <div className="w-app" style={{ background: 'var(--color-bg)', minHeight: '100%', display: 'flex' }}>
    {/* Left panel */}
    <div style={{ flex: 1, background: 'linear-gradient(160deg, #EEF3FF 0%, #FFFFFF 60%)', padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <WernherLogo size={24}/>
      <div>
        <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: '52px', maxWidth: 440, marginBottom: 16 }}>
          The KBTU student network.
        </div>
        <div style={{ fontSize: 16, lineHeight: '26px', color: 'var(--color-text-muted)', maxWidth: 420 }}>
          Branches for every corner of campus. Sign the ones you care about, stay anonymous in the ones you don't.
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 24, flexWrap: 'wrap', maxWidth: 440 }}>
          {BRANCHES.slice(0, 5).map(b => <BranchChip key={b.slug} branch={b}/>)}
        </div>
      </div>
      <div style={{ fontSize: 12, color: 'var(--color-text-subtle)' }}>© KBTU 2026 · Made by students, for students</div>
    </div>

    {/* Right panel */}
    <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: 48 }}>
      <div style={{ width: 420, background: 'var(--color-surface)', borderRadius: 20, padding: 32, boxShadow: 'var(--shadow-lg)' }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 8px' }}>Sign in</h1>
        <div style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 24 }}>Welcome back. Use your KBTU credentials or username.</div>

        <label style={{ display: 'block', marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-muted)', marginBottom: 6, letterSpacing: '0.02em' }}>Username</div>
          <div style={{ height: 44, border: '1.5px solid var(--color-border)', borderRadius: 10, padding: '0 14px', display: 'flex', alignItems: 'center', fontSize: 15 }}>alikhan</div>
        </label>
        <label style={{ display: 'block', marginBottom: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-muted)', marginBottom: 6, letterSpacing: '0.02em' }}>Password</div>
          <div style={{ height: 44, border: '1.5px solid var(--color-accent-500)', boxShadow: 'var(--shadow-focus)', borderRadius: 10, padding: '0 14px', display: 'flex', alignItems: 'center', fontSize: 15, color: 'var(--color-text-subtle)' }}>••••••••••••</div>
        </label>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: 'var(--color-accent-500)', fontWeight: 500 }}>Forgot password?</span>
        </div>

        <Button variant="primary" size="lg" full>Sign in</Button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0', color: 'var(--color-text-subtle)', fontSize: 12 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }}/>
          OR
          <div style={{ flex: 1, height: 1, background: 'var(--color-border)' }}/>
        </div>

        <Button variant="secondary" size="lg" full>Continue with KBTU SSO</Button>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--color-text-muted)' }}>
          No account yet? <span style={{ color: 'var(--color-accent-500)', fontWeight: 600 }}>Sign up</span>
        </div>
      </div>
    </div>
  </div>
);

// ---- Create post modal (Twitter-style) ----
// Branch is determined by where you are (like Reddit — you post while already
// inside a branch). No title, no body label, no anon toggle — Incognito branch
// handles anonymity by its nature, outside Incognito posts are never anonymous.
const CreatePostPage = () => {
  const branch = BRANCHES.find(b => b.slug === 'ml_club');
  const isIncognito = branch.is_incognito;
  const body = `going through the Mamba paper this Friday. bringing the whiteboard markers, you bring opinions.\n\nroom C-305, snacks after. bring laptop if you want to trace the recurrence.`;
  const remaining = 500 - body.length;

  return (
    <div className="w-app" style={{ background: 'rgba(15,23,42,0.48)', backdropFilter: 'blur(6px)', minHeight: '100%', display: 'grid', placeItems: 'start center', padding: '80px 32px' }}>
      <div style={{ width: 600, background: 'var(--color-surface)', borderRadius: 20, padding: '12px 20px 16px', boxShadow: 'var(--shadow-lg)' }}>
        {/* Close button */}
        <div style={{ display: 'flex', alignItems: 'center', height: 40, marginBottom: 4 }}>
          <button style={{ width: 34, height: 34, borderRadius: 999, color: 'var(--color-text-muted)', display: 'grid', placeItems: 'center', marginLeft: -6 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
          <div style={{ marginLeft: 'auto' }}>
            <Button variant="ghost" size="sm" style={{ color: 'var(--color-accent-500)', fontWeight: 600 }}>Drafts</Button>
          </div>
        </div>

        {/* Audience pill — shows which branch you're posting to (like reddit context) */}
        <div style={{ paddingLeft: 58 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, height: 28, padding: '0 12px 0 4px',
            borderRadius: 999, background: isIncognito ? 'var(--color-surface-muted)' : 'var(--color-accent-50)',
            color: isIncognito ? 'var(--color-text-muted)' : 'var(--color-accent-500)',
            fontSize: 13, fontWeight: 600, letterSpacing: '-0.005em', marginBottom: 4,
          }}>
            <BranchAvatar slug={branch.slug} name={branch.name} size={22} official={branch.is_official}/>
            <span>Posting to {branch.name}</span>
            {isIncognito && <Icons.mask size={13}/>}
          </div>
        </div>

        {/* Main row: avatar + textarea */}
        <div style={{ display: 'flex', gap: 14, paddingTop: 10 }}>
          {isIncognito ? (
            <UserAvatar anon size={44}/>
          ) : (
            <UserAvatar name="Alikhan B." size={44}/>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              minHeight: 160, fontSize: 20, lineHeight: '28px',
              color: 'var(--color-text)', letterSpacing: '-0.01em',
              whiteSpace: 'pre-wrap', paddingTop: 8, paddingBottom: 8,
              fontWeight: 400,
            }}>
              {body}
              <span style={{ display: 'inline-block', width: 2, height: 22, background: 'var(--color-accent-500)', verticalAlign: 'text-bottom', marginLeft: 1, animation: 'none' }}/>
            </div>
          </div>
        </div>

        {/* Incognito hint — shown only when posting to incognito, tiny + subtle */}
        {isIncognito && (
          <div style={{ paddingLeft: 58, marginTop: 8, marginBottom: 4, fontSize: 13, color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Icons.mask size={14}/> Your identity is hidden in Incognito.
          </div>
        )}

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--color-border)', margin: '12px 0 10px', marginLeft: 58 }}/>

        {/* Bottom row: attach tools + counter + post */}
        <div style={{ display: 'flex', alignItems: 'center', paddingLeft: 58 }}>
          <div style={{ display: 'flex', gap: 2, color: 'var(--color-accent-500)' }}>
            <ToolBtn><ImageIcon/></ToolBtn>
            <ToolBtn><GifIcon/></ToolBtn>
            <ToolBtn><PollIcon/></ToolBtn>
            <ToolBtn><EmojiIcon/></ToolBtn>
            <ToolBtn><HashIcon/></ToolBtn>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Character counter (ring) */}
            <CountRing remaining={remaining} max={500}/>
            <div style={{ width: 1, height: 24, background: 'var(--color-border)' }}/>
            <Button variant="primary" size="md" style={{ padding: '0 22px' }}>Post</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Small round icon button for composer tools
const ToolBtn = ({ children }) => (
  <button style={{
    width: 34, height: 34, borderRadius: 999, display: 'grid', placeItems: 'center',
    color: 'var(--color-accent-500)',
  }}>{children}</button>
);

// Composer tool icons (X-style, filled accent)
const ImageIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5" fill="currentColor" stroke="none"/><path d="m3 17 5-4 4 3 4-5 5 6"/></svg>;
const GifIcon = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><text x="12" y="15.5" textAnchor="middle" fontSize="7" fontWeight="700" fill="currentColor" stroke="none">GIF</text></svg>;
const PollIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="4" y="10" width="3.5" height="10" rx="1"/><rect x="10.25" y="5" width="3.5" height="15" rx="1"/><rect x="16.5" y="14" width="3.5" height="6" rx="1"/></svg>;
const EmojiIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 14s1.2 2 3.5 2 3.5-2 3.5-2"/><circle cx="9" cy="10" r="0.8" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="0.8" fill="currentColor" stroke="none"/></svg>;
const HashIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg>;

// Circular character counter
const CountRing = ({ remaining, max }) => {
  const used = max - remaining;
  const pct = Math.min(used / max, 1);
  const near = remaining <= 20;
  const over = remaining < 0;
  const r = 10, c = 2 * Math.PI * r;
  const stroke = over ? 'var(--color-danger)' : near ? 'var(--color-warning)' : 'var(--color-accent-500)';
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      {near && <span style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', color: over ? 'var(--color-danger)' : 'var(--color-text-muted)', fontWeight: 500 }}>{remaining}</span>}
      <svg width="26" height="26" viewBox="0 0 26 26">
        <circle cx="13" cy="13" r={r} fill="none" stroke="var(--color-border)" strokeWidth="2.5"/>
        <circle cx="13" cy="13" r={r} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 13 13)"/>
      </svg>
    </div>
  );
};

Object.assign(window, { FeedPage, BranchPage, PostDetailPage, ProfilePage, BranchesListPage, AuthPage, CreatePostPage });
