// PostCard + Composer row + CommentThread

const timeAgo = (t) => t; // already strings like "2h"

const PostCard = ({ post, compact = false }) => {
  const anon = post.is_anonymous;
  return (
    <article style={{
      background: 'var(--color-surface)', borderRadius: 16, padding: 20,
      boxShadow: 'var(--shadow-sm)', display: 'flex', gap: 16, marginBottom: 12,
      transition: 'box-shadow 150ms var(--ease-out)',
    }}>
      <VotePill score={post.score} myVote={post.my_vote}/>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <BranchChip branch={post.branch}/>
          <span style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>·</span>
          {anon ? (
            <span style={{ fontSize: 13, color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
              <Icons.mask size={14}/> Anonymous
            </span>
          ) : (
            <span style={{ fontSize: 13, color: 'var(--color-text-muted)', fontWeight: 500 }}>@{post.author.username}</span>
          )}
          <span style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>·</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>{timeAgo(post.created_at)}</span>
        </div>

        <h3 style={{
          fontSize: 18, lineHeight: '26px', fontWeight: 600, margin: '0 0 6px',
          letterSpacing: '-0.015em', color: 'var(--color-text)',
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>{post.title}</h3>

        {!compact && (
          <div style={{
            fontSize: 15, lineHeight: '24px', color: 'var(--color-text-muted)',
            display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            marginBottom: 12,
          }}>{post.body}</div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button style={{ height: 32, padding: '0 10px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: 'var(--color-text-muted)' }}>
            <Icons.message size={16}/>
            <span>{post.comments_count}</span>
          </button>
          <button style={{ height: 32, padding: '0 10px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: 'var(--color-text-muted)' }}>
            <Icons.share size={16}/>
            <span>Share</span>
          </button>
          <button style={{ height: 32, padding: '0 10px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 500, color: 'var(--color-text-muted)' }}>
            <Icons.bookmark size={16}/>
            <span>Save</span>
          </button>
          <div style={{ marginLeft: 'auto' }}>
            <button style={{ width: 32, height: 32, borderRadius: 999, display: 'grid', placeItems: 'center', color: 'var(--color-text-muted)' }}>
              <Icons.more size={18}/>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

const Composer = ({ placeholder = "What's happening in KBTU?" }) => (
  <div style={{
    background: 'var(--color-surface)', borderRadius: 16, padding: 16,
    boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12,
  }}>
    <UserAvatar name="Alikhan B." size={40}/>
    <div style={{
      flex: 1, height: 44, borderRadius: 999, background: 'var(--color-surface-muted)',
      display: 'flex', alignItems: 'center', padding: '0 18px',
      fontSize: 15, color: 'var(--color-text-subtle)',
    }}>{placeholder}</div>
    <Button variant="primary" size="md" leading={<Icons.plus size={16}/>}>Post</Button>
  </div>
);

const FeedTabs = ({ active = 'following', onChange }) => {
  const tabs = [
    { id: 'following', label: 'Following' },
    { id: 'explore', label: 'Explore' },
    { id: 'hot', label: 'Hot', icon: <Icons.flame size={16}/> },
    { id: 'new', label: 'New', icon: <Icons.clock size={16}/> },
  ];
  return (
    <div style={{
      background: 'var(--color-surface)', borderRadius: 16,
      boxShadow: 'var(--shadow-sm)', padding: '0 8px',
      display: 'flex', marginBottom: 12, position: 'relative',
    }}>
      {tabs.map(t => {
        const isActive = active === t.id;
        return (
          <button key={t.id} onClick={() => onChange && onChange(t.id)} style={{
            height: 48, padding: '0 16px', fontSize: 14, fontWeight: 600,
            color: isActive ? 'var(--color-accent-500)' : 'var(--color-text-muted)',
            position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 6,
            letterSpacing: '-0.005em',
          }}>
            {t.icon}
            {t.label}
            {isActive && <span style={{ position: 'absolute', left: 12, right: 12, bottom: 6, height: 3, borderRadius: 999, background: 'var(--color-accent-500)' }}/>}
          </button>
        );
      })}
    </div>
  );
};

// Recursive comment
const Comment = ({ c, depth = 0 }) => {
  const hasReplies = c.replies && c.replies.length > 0;
  return (
    <div style={{ display: 'flex', gap: 12, marginTop: depth === 0 ? 16 : 12 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <UserAvatar name={c.author.display_name} size={32}/>
        {hasReplies && <div style={{ width: 1, flex: 1, background: 'var(--color-border)', marginTop: 8 }}/>}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <span style={{ fontSize: 14, fontWeight: 600 }}>{c.author.display_name}</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>@{c.author.username}</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>·</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-subtle)' }}>{c.created_at}</span>
        </div>
        <div style={{ fontSize: 15, lineHeight: '22px', color: 'var(--color-text)', marginBottom: 8 }}>{c.body}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <VoteInline score={c.score} myVote={c.my_vote}/>
          <button style={{ height: 28, padding: '0 10px', borderRadius: 999, fontSize: 12, fontWeight: 500, color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Icons.message size={14}/> Reply
          </button>
        </div>
        {hasReplies && (
          <div style={{ marginTop: 4 }}>
            {c.replies.map(r => <Comment key={r.id} c={r} depth={depth + 1}/>)}
          </div>
        )}
      </div>
    </div>
  );
};

Object.assign(window, { PostCard, Composer, FeedTabs, Comment });
