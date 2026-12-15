// The résumé as real text. Keep in sync with resume.pdf (Kennedy's one-page résumé).
// Phone and street address stay off on purpose.
export const resume = {
  location: 'Rogers, AR',
  summary:
    'UX designer who creates intuitive, visually polished experiences and simplifies complex workflows. I combine UI design, user-centered research, and rapid prototyping to turn complicated business problems into accessible solutions that make products easier to use.',
  jobs: [
    {
      title: 'UX Designer', org: 'Walmart Global Tech', where: 'Bentonville, AR', when: '2024 – Present',
      points: [
        "Design the UI for ReimburseMe, Walmart's expense reimbursement app used by 9K+ associates, on a team led by a senior UX designer.",
        'Designed end-to-end flows for receipt OCR capture, per diem, vehicle management, InComm and credit cards, and export; now own the UI for itemizations (splitting one receipt across expense types).',
        'Partner with product managers and engineers through design reviews and working sessions; run visual QA against Figma before release.',
        'Took part in usability testing of the Missing Receipt Affidavit flow with five participants.',
        'UX Design Lead on a clickable prototype connecting Data Hub reports to Studio, an AI storytelling workspace (2 iterations, desktop and mobile).',
        "UX designer on the Workforce Planning Portal redesign, moving a store scheduling tool onto Walmart's new design system.",
      ],
    },
    {
      title: 'Product Management Specialist Intern', org: 'Walmart Global Tech', where: 'Bentonville, AR', when: 'Jun – Aug 2024',
      points: [
        "Prioritized global service types in product roadmaps aligned with the Built Environment's technology and research strategy.",
        'Ran competitive analysis and gathered client feedback with stakeholders to understand user needs and pain points.',
        'Researched business needs and turned them into a prototype for an internal expense platform; presented deliverables to the CTO.',
      ],
    },
    {
      title: 'Web Design Intern', org: 'MSU ADA Accessibility', when: 'Jun 2024',
      points: [
        "Made wireframes, mockups, and prototypes; defined the client's vision and a long-term roadmap.",
        'Ran usability tests and gathered user feedback to improve the experience.',
      ],
    },
    {
      title: 'UX Design Lead (contract)', org: 'Ani', where: 'Animanga social app', when: 'Feb 2022 – Jun 2025',
      points: [
        'Led product design for a platform where fans track, discover, and talk about anime and manga.',
        'Designed the MVP from the ground up; it reached 10K+ downloads in its first month.',
        'Built a scalable design system: color tokens, type scale, variants, and reusable components.',
      ],
    },
  ],
  projects: [
    { title: 'TexStyle', slug: 'texstyle', when: 'Fall 2024',
      text: 'Mobile shopping app that grades clothing on sustainability, labor, and transparency. Team of four (Michigan State, GD468 Interaction Design); Co-Director of Graphic Design and Content Strategy; ran usability tests with fashion students.' },
    { title: 'Fitness Bingo', slug: 'fitness-bingo', when: '',
      text: 'Mobile app that turns workouts into bingo challenges. Sole designer, for a graphic design class.' },
  ],
  practice: ['User research', 'Usability testing', 'Wireframing', 'Prototyping', 'Information architecture and user flows', 'Visual QA', 'Agile / Scrum', 'Feature definition and acceptance criteria'],
  tools: ['Figma', 'Figma Make', 'Adobe Creative Suite', 'Miro', 'Jira', 'Confluence', 'HTML / CSS', 'GitHub', 'Wibey'],
};
