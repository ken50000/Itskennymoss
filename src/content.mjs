// Site-wide facts and the project list. Edit here, then run `node src/build.mjs`.
// Source of truth: Kennedy's existing portfolio (github.com/ken50000/Kennedy-s-Portfolio).
// Rules: never invent facts. Anything unconfirmed is `todo` (shows as a visible "To be added" note on the page).

export const site = {
  name: 'Kennedy Campbell',
  role: 'UX Designer',
  location: 'Bentonville, Arkansas',
  email: 'campbellkennedy09@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kennedypcampbell/',
  experience: '6 years of experience',
  description:
    'Kennedy Campbell is a UX designer at Walmart Global Tech designing UI for enterprise finance tools.',
  // Her own two-sentence intro (kept in her words).
  intro:
    "I'm a UX designer who specializes in creating intuitive, visually polished experiences and simplifying complex workflows. I combine strong UI design, user-centered research, and rapid prototyping to turn complicated business problems into thoughtful, accessible solutions that make products easier to use.",
  introSub:
    "I'm Kennedy. At Walmart Global Tech, I design the UI for ReimburseMe, the app associates use to get their expenses paid back. Before that, I helped launch Ani, an animanga social app, from its first screens.",
};

// Each project's own colors sit inside the sunrise palette.
//   c     main accent (decoration, glows)
//   c2    second gradient stop
//   deep  accent dark enough for text on the cream page (4.5:1)
//   ink   text on top of the accent
// mode: 'locked' (NDA, passcode) | 'open' (video stage, no passcode) | 'story' (standard page)
// hero: how the top of the case study is staged; varies per project on purpose.
export const projects = [
  {
    slug: 'reimburseme',
    title: 'ReimburseMe',
    summary: "A year of growing on Walmart's expense app, from UI updates to owning the itemizations flow.",
    role: 'User Interface Designer → UX Designer',
    timeline: '2024 – present',
    team: 'Senior UX designer (lead), product managers, engineers',
    category: 'Enterprise · Expense app',
    cover: { src: 'reimburseme/cover', alt: 'Abstract ReimburseMe cover: a laptop and phone with simplified expense screens, and a receipt being split into line items' },
    mode: 'locked',
    payload: 'locked/reimburseme.json',
    kicker: 'Enterprise product · Under NDA',
    device: 'laptop',
    mark: 'receipt',
    colors: { c: '#ffb800', c2: '#ff7a1a', deep: '#8a4b00', ink: '#1a0b1e' },
    hover: ['Itemizations', 'OCR receipt capture', 'Per diem', 'Visual QA'],
  },
  {
    slug: 'workforce-planning',
    title: 'Workforce Planning Portal',
    summary: "Bringing a legacy store scheduling tool onto Walmart's new design system, with AI help built into the moment a conflict comes up.",
    role: 'UX Designer',
    timeline: null, // TODO: dates not confirmed yet
    category: 'Enterprise · Scheduling tool',
    cover: null, // Old screens were unblurred Walmart screens and were not reused. Needs a blurred/abstracted image.
    mode: 'story',
    hero: 'schedule',
    colors: { c: '#ff7a1a', c2: '#ff4f6d', deep: '#a33a00', ink: '#1a0b1e' },
    hover: ['Design system migration', 'Scheduling dashboard', 'AI at the point of conflict'],
  },
  {
    slug: 'ani',
    title: 'Ani',
    summary: 'Designing an animanga social app from first screens to an MVP that reached 10K+ downloads in its first month.',
    role: 'UX Design Lead (contract)',
    timeline: 'Feb 2022 – Jun 2025',
    team: 'Product managers and engineers',
    category: 'Consumer · Social app',
    cover: { src: 'ani/cover', alt: 'Ani character illustration by Kyle Kelley of a red-haired girl in a white outfit, sitting on a white block against a red background' },
    coverCredit: 'Cover illustration by Kyle Kelley',
    mode: 'story',
    hero: 'phones',
    colors: { c: '#ff1f6b', c2: '#d4148f', deep: '#b0104f', ink: '#ffffff' },
    hover: ['Discovery sprint', 'Design system', 'MVP launch'],
  },
  {
    slug: 'topcoder-ideas',
    title: 'Topcoder Ideas',
    summary: 'A community space where Topcoder members submit, discover, and upvote ideas that can grow into paid challenges.',
    role: 'UX Designer',
    timeline: null, // TODO: when, and in what context
    category: 'Community platform',
    cover: null, // Real screens exist on her old Framer site but were not provided to the repo.
    mode: 'story',
    hero: 'ideas',
    colors: { c: '#ff5b5b', c2: '#ff3d8b', deep: '#b3243a', ink: '#ffffff' },
    hover: ['Feature design', 'Submission flow', 'Community voting'],
  },
  {
    slug: 'walmart-intake-forms',
    title: 'Walmart Intake Form Redesign',
    summary: 'My summer 2024 Walmart internship project: redesigning an internal app so vendors and approvers can submit and process intake forms faster.',
    role: 'Product Management Specialist Intern, Walmart Global Tech',
    timeline: 'Jun – Aug 2024 · Summer internship',
    category: 'Internship · Enterprise internal app',
    cover: { src: 'walmart-intake-forms/cover', alt: 'Abstract cover: a desktop showing a step-by-step intake form with an approvals panel, beside a stack of forms with a check mark' },
    mode: 'locked',
    payload: 'locked/walmart-intake-forms.json',
    kicker: 'Walmart internship · Under NDA',
    device: 'laptop',
    ratio: '1600 / 1020',
    mark: 'form',
    colors: { c: '#ffe14d', c2: '#ffb800', deep: '#7a5a00', ink: '#1a0b1e' },
    hover: ['Internal tool', 'Prototype', 'Presented to the CTO'],
  },
  {
    slug: 'texstyle',
    title: 'Texstyle',
    summary: 'A shopping app that grades clothing brands on sustainability, labor, and transparency, so shoppers can spot better options.',
    role: 'Co-Director of Graphic Design, Content Strategy',
    timeline: 'Fall 2024',
    team: '4 designers. Matthew Scott Hernandez (project lead), Melayna Elliott, Timothy Ewald, and me',
    category: 'Mobile · Shopping app',
    cover: { src: 'texstyle/cover', alt: 'Texstyle cover: the texstyle logo on a phone, beside cards for sustainability, labor practices, and transparency' },
    mode: 'open',
    video: 'assets/media/texstyle.mp4',
    poster: 'assets/media/texstyle-poster.jpg',
    device: 'phone',
    frame: false, // the recording already includes the phone
    ratio: '670 / 1430',
    kicker: 'Class project · Michigan State University',
    mark: 'sun',
    colors: { c: '#c6ec5a', c2: '#ffe14d', deep: '#3f6a00', ink: '#10170a' },
    hover: ['Team of four', 'Usability testing', 'Hi-fi prototype'],
  },
  {
    slug: 'fitness-bingo',
    title: 'Fitness Bingo',
    summary: 'A mobile app that turns workouts into bingo challenges, so trying new exercises feels like a game.',
    role: 'Sole designer, graphic design class project',
    timeline: null, // TODO: semester/year and class name
    category: 'Mobile · Fitness app',
    cover: { src: 'fitness-bingo/cover', alt: 'Fitness Bingo cover: a phone showing a bingo board with a completed diagonal, under rainbow waves' },
    mode: 'story',
    hero: 'bingo',
    colors: { c: '#ff3d8b', c2: '#ffb800', deep: '#b0104f', ink: '#1a0b1e' },
    hover: ['Gamification', 'Lo-fi to final', 'Solo project'],
  },
  {
    slug: 'data-platform-concept',
    title: 'Data Platform Concept',
    summary: "A concept film for an internal data and dashboard tool. Under NDA, so it's shared by passcode.",
    role: 'UX Design Lead',
    timeline: 'Coming soon · Q4',
    category: 'Concept · Data tool',
    cover: { src: 'data-platform-concept/cover', alt: 'Abstract cover: a report hub in a browser window, an AI chat drawer beside it, and the bar chart it builds' },
    mode: 'locked',
    payload: 'locked/data-platform-concept.json',
    kicker: 'Concept · Under NDA',
    device: 'laptop',
    mark: 'lock',
    colors: { c: '#d4148f', c2: '#7a1fd6', deep: '#9c0f69', ink: '#ffffff' },
    hover: ['Concept film', 'AI-assisted reporting', 'Desktop and mobile'],
  },
  {
    slug: 'elephant-in-the-room',
    title: 'The Elephant in the Room',
    summary: 'A phone game that helps a team say the hard thing safely, then choose three commitments together.',
    role: 'Project owner, UX Designer',
    timeline: 'Nov 2026',
    category: 'Web app · Team game',
    tools: 'AI (Claude) to build it, Vercel, GitHub',
    cover: { src: 'elephant-in-the-room/cover', alt: 'The Elephant in the Room home page, with a blue cartoon elephant saying "ahem", the tagline "Speak up. Work together. Make things better.", and a QR code for players to join' },
    mode: 'open',
    video: 'assets/media/elephant.mp4',
    poster: 'assets/media/elephant-poster.jpg',
    device: 'phone',
    frame: true,
    ratio: '390 / 844',
    kicker: 'Team game · Built with AI',
    mark: 'form',
    colors: { c: '#ffc83d', c2: '#ff7a1a', deep: '#8a5a00', ink: '#1a0b1e' },
    hover: ['Facilitation design', 'Safety by design', 'Built with AI'],
  },
];

export const experience = [
  { when: '2024 – now', title: 'UX Designer', org: 'Walmart Global Tech', where: 'Bentonville, AR',
    text: "I design UI for flows in ReimburseMe, Walmart's expense app, on a team led by a senior UX designer." },
  { when: 'Jun – Aug 2024', title: 'Product Management Specialist Intern', org: 'Walmart Global Tech', where: 'Bentonville, AR',
    text: 'Prioritized roadmaps, ran competitive analysis, prototyped an internal expense platform, and presented to the CTO.' },
  { when: 'Jun 2024', title: 'Web Design Intern', org: 'MSU ADA Accessibility', where: 'West Bloomfield, MI',
    text: "Made wireframes and prototypes and ran usability tests to shape a client's accessibility roadmap." },
  { when: 'Feb 2022 – Jun 2025', title: 'UX Design Lead', org: 'Ani', where: 'Nashville, TN',
    text: 'Designed the core experience and design system for an animanga social app. The MVP reached 10K+ downloads in its first month.' },
];

export const skills = {
  practice: ['User research', 'Usability testing', 'Wireframing', 'Prototyping', 'Information architecture', 'User flows', 'Visual QA', 'Agile / Scrum', 'Product lifecycle management', 'B2B and B2C'],
  tools: ['Figma', 'Figma Make', 'Adobe Creative Suite', 'Miro', 'Jira', 'Confluence', 'Canva', 'HTML / CSS', 'VS Code', 'GitHub'],
};
