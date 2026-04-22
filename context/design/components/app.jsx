// Root app — assembles all pages on the design canvas

const PAGE_W = 1440;
const PAGE_H = 980;

const ArtPage = ({ children }) => (
  <div style={{ width: PAGE_W, height: PAGE_H, overflow: 'hidden', background: 'var(--color-bg)' }}>
    <TokenStyles/>
    {children}
  </div>
);

const App = () => (
  <DesignCanvas>
    <DCSection id="main" title="wernher · web" subtitle="Светлая тема · синий акцент · Inter · 5 ключевых страниц КБТУ-соцсети">
      <DCArtboard id="feed"    label="01 · Home feed"      width={PAGE_W} height={PAGE_H}><ArtPage><FeedPage/></ArtPage></DCArtboard>
      <DCArtboard id="thread"  label="02 · Post & thread"  width={PAGE_W} height={PAGE_H}><ArtPage><PostDetailPage/></ArtPage></DCArtboard>
      <DCArtboard id="profile" label="03 · Profile"        width={PAGE_W} height={PAGE_H}><ArtPage><ProfilePage/></ArtPage></DCArtboard>
      <DCArtboard id="branch"  label="04 · Branch page"    width={PAGE_W} height={PAGE_H}><ArtPage><BranchPage/></ArtPage></DCArtboard>
      <DCArtboard id="list"    label="05 · Branches list"  width={PAGE_W} height={PAGE_H}><ArtPage><BranchesListPage/></ArtPage></DCArtboard>
    </DCSection>

    <DCSection id="auxiliary" title="Вспомогательное" subtitle="Авторизация и создание поста">
      <DCArtboard id="auth"    label="Sign in"             width={PAGE_W} height={PAGE_H}><ArtPage><AuthPage/></ArtPage></DCArtboard>
      <DCArtboard id="compose" label="Create post (modal)" width={PAGE_W} height={PAGE_H}><ArtPage><CreatePostPage/></ArtPage></DCArtboard>
    </DCSection>
  </DesignCanvas>
);

window.App = App;
ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
