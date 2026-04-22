// Demo data — branches, posts, comments, users
const BRANCHES = [
  { slug: 'main', name: 'Main', is_official: true, description: 'University-wide announcements, news, and everything that doesn’t fit anywhere else.', subscribers_count: 12340, posts_count: 4120, is_subscribed: true },
  { slug: 'incognito', name: 'Incognito', is_official: true, is_incognito: true, description: 'Anonymous thoughts, questions and vents. All posts here are masked.', subscribers_count: 8910, posts_count: 3208, is_subscribed: true },
  { slug: 'lost_and_found', name: 'Lost & Found', is_official: true, description: 'Missing AirPods? Found a student ID? Post it here.', subscribers_count: 4120, posts_count: 812, is_subscribed: false },
  { slug: 'dorm_life', name: 'Dorm Life', is_official: true, description: 'Wi-Fi drama, kitchen tips, and the 3 AM noise committee.', subscribers_count: 5690, posts_count: 2140, is_subscribed: true },
  { slug: 'help', name: 'Help', is_official: true, description: 'Coursework, bureaucracy, and “how do I…” questions.', subscribers_count: 3420, posts_count: 1880, is_subscribed: false },
  { slug: 'tournaments', name: 'Tournaments', is_official: true, description: 'Hackathons, CTFs, sports brackets and prize pools.', subscribers_count: 2810, posts_count: 540, is_subscribed: false },
  { slug: 'side_hustles', name: 'Side Hustles', is_official: true, description: 'Gigs, tutoring, freelance and internships shared by students.', subscribers_count: 3980, posts_count: 980, is_subscribed: true },
  { slug: 'student_life', name: 'Student Life', is_official: true, description: 'Cafeteria reviews, weekend plans and the general vibe on campus.', subscribers_count: 7300, posts_count: 2680, is_subscribed: false },
  { slug: 'ml_club', name: 'ML Club', is_official: false, description: 'For people who love ML. Paper reviews, project threads, study groups.', subscribers_count: 612, posts_count: 88, is_subscribed: true, created_by: { username: 'dina' } },
  { slug: 'film_nights', name: 'Film Nights', is_official: false, description: 'Weekly movie picks and debates.', subscribers_count: 240, posts_count: 41, is_subscribed: false },
  { slug: 'board_games', name: 'Board Games', is_official: false, description: 'Catan, Codenames, CS:GO nights in auditorium C-305.', subscribers_count: 180, posts_count: 28, is_subscribed: false },
  { slug: 'kazakh_poetry', name: 'Kazakh Poetry', is_official: false, description: 'Өлеңдер, аудармалар, авторлық оқулар.', subscribers_count: 96, posts_count: 22, is_subscribed: false },
];

const USERS = {
  alikhan: { username: 'alikhan', display_name: 'Alikhan B.', bio: 'SE ’26 · writing small Rust programs and smaller essays.', posts_count: 34, comments_count: 212, created_at: '2025-09-01T00:00:00Z' },
  dina: { username: 'dina', display_name: 'Dina Z.', bio: 'ML · coffee · bouldering.', posts_count: 58, comments_count: 340, created_at: '2024-08-11T00:00:00Z' },
  nurs: { username: 'nurs', display_name: 'Nurs.', bio: 'math TA, dorm 3.', posts_count: 22, comments_count: 180, created_at: '2025-01-04T00:00:00Z' },
  amina: { username: 'amina', display_name: 'Amina K.', bio: 'design · illustration · side projects.', posts_count: 41, comments_count: 260 },
  tim: { username: 'tim', display_name: 'Timur.', bio: 'CS ’27.', posts_count: 12, comments_count: 90 },
};

const POSTS = [
  {
    id: 1, title: 'The new C-block Wi-Fi actually works now',
    body: 'I tested it for three days straight between the 4th-floor study rooms and the café on the ground floor. Consistent 180–220 Mbps, no drops during Zoom. Whoever finally fixed the AP placement — thank you. Still bad in the basement labs though, be warned.',
    branch: BRANCHES.find(b => b.slug === 'main'),
    author: USERS.alikhan, is_anonymous: false,
    score: 312, upvotes: 340, downvotes: 28, comments_count: 47, my_vote: 1,
    created_at: '2h',
  },
  {
    id: 2, title: 'Lost: grey ThinkPad charger near aud. 217',
    body: 'Left it plugged in during the 10 AM lecture and only noticed after lunch. Has a small sticker of a pigeon on the brick. Reward: one (1) latte.',
    branch: BRANCHES.find(b => b.slug === 'lost_and_found'),
    author: USERS.nurs, is_anonymous: false,
    score: 28, upvotes: 30, downvotes: 2, comments_count: 6, my_vote: 0,
    created_at: '5h',
  },
  {
    id: 3, title: 'Why does everyone pretend they read the syllabus',
    body: 'Genuine question. Every group project someone asks “when is the midterm” and it has been on the page since week one. Am I the weird one for checking?',
    branch: BRANCHES.find(b => b.slug === 'incognito'),
    author: null, is_anonymous: true,
    score: 892, upvotes: 930, downvotes: 38, comments_count: 214, my_vote: 0,
    created_at: '8h',
  },
  {
    id: 4, title: 'Paper club, Friday 7pm — “Mamba: Linear-Time Sequence Modeling”',
    body: 'Going through the Mamba paper this Friday. Bringing the whiteboard markers, you bring opinions. Room C-305, snacks after.',
    branch: BRANCHES.find(b => b.slug === 'ml_club'),
    author: USERS.dina, is_anonymous: false,
    score: 74, upvotes: 78, downvotes: 4, comments_count: 19, my_vote: 1,
    created_at: '12h',
  },
  {
    id: 5, title: 'Is anyone else’s fridge making the sound of a whale',
    body: 'Dorm 2, kitchen on floor 4. Every night around 2 AM. My roommate thinks I’m lying. I have not slept since Tuesday.',
    branch: BRANCHES.find(b => b.slug === 'dorm_life'),
    author: USERS.tim, is_anonymous: false,
    score: 541, upvotes: 560, downvotes: 19, comments_count: 83, my_vote: 0,
    created_at: '1d',
  },
  {
    id: 6, title: 'Freelance gig: illustrations for a local coffee brand',
    body: '5 illustrations, flat style, one week turnaround. They pay on time (I’ve worked with them). DM me if you want the intro — I’ll vouch.',
    branch: BRANCHES.find(b => b.slug === 'side_hustles'),
    author: USERS.amina, is_anonymous: false,
    score: 42, upvotes: 44, downvotes: 2, comments_count: 11, my_vote: 0,
    created_at: '1d',
  },
];

const COMMENTS = [
  {
    id: 101, body: 'Finally. I wrote a formal complaint last semester and got a “we’ll look into it” template reply. Now I feel seen.',
    author: USERS.dina, score: 38, my_vote: 0, created_at: '1h',
    replies: [
      {
        id: 102, body: 'same. the apology should have been retroactive.', author: USERS.nurs, score: 12, my_vote: 1, created_at: '45m',
        replies: [
          { id: 103, body: 'retroactive apology is my new favorite phrase', author: USERS.alikhan, score: 6, my_vote: 0, created_at: '30m', replies: [] }
        ]
      },
    ]
  },
  {
    id: 104, body: 'Can confirm, tested on a 2019 MBP — used to drop every 4 minutes, now stable through a full lecture.',
    author: USERS.tim, score: 21, my_vote: 1, created_at: '1h', replies: []
  },
  {
    id: 105, body: 'basement labs are cursed. every semester someone tries, every semester it fails.',
    author: USERS.amina, score: 17, my_vote: 0, created_at: '40m', replies: [
      { id: 106, body: 'the concrete is 60cm thick. the only fix is a wired run.', author: USERS.nurs, score: 9, my_vote: 0, created_at: '20m', replies: [] }
    ]
  },
];

Object.assign(window, { BRANCHES, USERS, POSTS, COMMENTS });
