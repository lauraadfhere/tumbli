export interface CvExperience {
  company: string;
  role: string;
  start: string;
  end: string;
  current: boolean;
  bullets: string[];
}

export interface CvEducation {
  school: string;
  degree: string;
  start: string;
  end: string;
}

export interface CvData {
  basics: {
    fullName: string;
    firstName: string;
    lastName: string;
    headline: string;
    useHeadlineAsTitle: boolean;
    photoUrl: string;
    linkedin: string;
    email: string;
    phone: string;
    location: string;
    address: string;
    postalCode: string;
    country: string;
    birthDate: string;
    birthPlace: string;
    drivingLicence: string;
    sex: string;
  };
  summary: string;
  experience: CvExperience[];
  education: CvEducation[];
  skills: string[];
  layout: {
    template: string;
    accent: string;
    font: string;
    fontSize: string;
    spacing: string;
    padding: string;
    sectionOrder: CvSectionKey[];
  };
}

export const CV_TEMPLATES = ['classic', 'modern', 'minimal', 'serif', 'onyx'] as const;
export type CvTemplate = (typeof CV_TEMPLATES)[number];

export const SECTION_KEYS = ['summary', 'experience', 'education', 'skills'] as const;
export type CvSectionKey = (typeof SECTION_KEYS)[number];

/** Stored order may be partial or stale — fall back to defaults, keep every key once. */
export function resolveSectionOrder(order: unknown): CvSectionKey[] {
  const stored = Array.isArray(order)
    ? order.filter((k): k is CvSectionKey => (SECTION_KEYS as readonly string[]).includes(k as string))
    : [];
  return [...stored, ...SECTION_KEYS.filter((k) => !stored.includes(k))];
}

/** Move array item `from` → `to`, returning a new array. */
export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= arr.length || to >= arr.length) return arr;
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function emptyCvData(template: string = 'classic'): CvData {
  return {
    basics: {
      fullName: '', firstName: '', lastName: '', headline: '', useHeadlineAsTitle: false,
      photoUrl: '', linkedin: '', email: '', phone: '', location: '',
      address: '', postalCode: '', country: '',
      birthDate: '', birthPlace: '', drivingLicence: '', sex: '',
    },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    layout: {
      template, accent: '#18181b', font: 'sans', fontSize: 'medium', spacing: 'normal', padding: 'standard',
      sectionOrder: [...SECTION_KEYS],
    },
  };
}

/** Template-specific starter content — ships ready-made, the user just replaces the details. */
export function starterCvData(template: string = 'classic'): CvData {
  const data = emptyCvData(template);
  if (template === 'classic' || template === 'onyx') {
    // Ready-made profile (from the bundled Word template) — Full-Stack Developer
    data.basics.firstName = 'Ahmed';
    data.basics.lastName = 'Benali';
    data.basics.fullName = 'Ahmed Benali';
    data.basics.headline = 'Full-Stack Web Developer';
    data.basics.useHeadlineAsTitle = true;
    data.basics.email = 'ahmed.benali@example.com';
    data.basics.phone = '+213 555 12 34 56';
    data.basics.location = 'Oran';
    data.basics.country = 'Algeria';
    data.basics.linkedin = 'linkedin.com/in/ahmedbenali';
    data.summary =
      'Full-stack developer with 8 years of experience building web applications for startups and mid-size companies. Specialised in Next.js, Node.js and cloud deployment, with a strong record of delivering products on time, improving performance and mentoring junior developers. Comfortable working in Arabic, French and English with international teams.';
    data.experience = [
      {
        role: 'Senior Full-Stack Developer',
        company: 'TechNova Solutions, Oran',
        start: '2021',
        end: '',
        current: true,
        bullets: [
          'Lead a team of 5 developers building a SaaS platform used by more than 20,000 monthly users',
          'Migrated the front end from React SPA to Next.js, cutting page load time by 45%',
          'Designed an automated document-generation service (Word and PDF) that saves clients about 30 hours of manual work per week',
          'Introduced code reviews and CI/CD pipelines, reducing production bugs by 35%',
        ],
      },
      {
        role: 'Full-Stack Developer',
        company: 'Digital Horizon Agency, Algiers',
        start: '2018',
        end: '2021',
        current: false,
        bullets: [
          'Delivered 25+ websites and web apps for clients in e-commerce, education and logistics',
          'Built RESTful APIs with Node.js and PostgreSQL serving mobile and web clients',
          'Integrated local payment gateways and multilingual (Arabic RTL / French) interfaces',
          'Mentored 4 junior developers and ran weekly knowledge-sharing sessions',
        ],
      },
      {
        role: 'Junior Web Developer',
        company: 'Sahara Soft, Oran',
        start: '2017',
        end: '2018',
        current: false,
        bullets: [
          'Developed responsive front-end components with HTML, CSS and JavaScript',
          'Fixed over 150 bugs and wrote the first automated tests for the company’s main product',
        ],
      },
    ];
    data.education = [
      {school: 'University of Oran 1', degree: "Master's in Software Engineering", start: '2016', end: '2018'},
      {school: 'University of Oran 1', degree: "Bachelor's in Computer Science", start: '2013', end: '2016'},
    ];
    data.skills = [
      'Next.js & React', 'Node.js & REST APIs', 'TypeScript / JavaScript',
      'PostgreSQL & MongoDB', 'Tailwind CSS & UI design', 'Git, CI/CD, Docker',
      'Agile / Scrum', 'AWS Cloud Practitioner', 'Arabic · French · English',
    ];
  }
  if (template === 'modern') {
    data.basics.firstName = 'Alex';
    data.basics.lastName = 'Rivera';
    data.basics.fullName = 'Alex Rivera';
    data.basics.headline = 'Product Designer';
    data.basics.useHeadlineAsTitle = true;
    data.basics.email = 'alex@risette.dev';
    data.basics.phone = '+34 600 000 000';
    data.basics.location = 'Madrid';
    data.basics.country = 'Spain';
    data.summary = SAMPLE_CV.summary;
    data.experience = SAMPLE_CV.experience.map((e) => ({...e, bullets: [...e.bullets]}));
    data.education = SAMPLE_CV.education.map((e) => ({...e}));
    data.skills = [...SAMPLE_CV.skills];
  }
  if (template === 'minimal') {
    data.basics.firstName = 'Maya';
    data.basics.lastName = 'Chen';
    data.basics.fullName = 'Maya Chen';
    data.basics.headline = 'Marketing Manager';
    data.basics.useHeadlineAsTitle = true;
    data.basics.email = 'maya.chen@example.com';
    data.basics.phone = '+44 7700 900123';
    data.basics.location = 'London';
    data.basics.country = 'United Kingdom';
    data.summary =
      'Marketing manager with 7 years growing B2B brands — demand generation, content strategy and lifecycle campaigns that turn pipeline into revenue.';
    data.experience = [
      {
        role: 'Marketing Manager',
        company: 'Brightline SaaS',
        start: '2021',
        end: '',
        current: true,
        bullets: [
          'Grew marketing-sourced pipeline 62% YoY through SEO and partner webinars',
          'Led rebrand and site relaunch — conversion up 2.4× in six months',
          'Manage a team of 3 across content, paid and events',
        ],
      },
      {
        role: 'Content Marketing Lead',
        company: 'Fieldstone',
        start: '2018',
        end: '2021',
        current: false,
        bullets: [
          'Built the content engine from zero — 40k organic sessions/month in year two',
          'Ran nurture campaigns that lifted trial-to-paid conversion by 15%',
        ],
      },
    ];
    data.education = [
      {school: 'King’s College London', degree: 'BA Marketing & Communications', start: '2013', end: '2016'},
    ];
    data.skills = ['Demand generation', 'SEO & content', 'HubSpot', 'Analytics', 'Brand strategy'];
  }
  if (template === 'serif') {
    data.basics.headline = 'Office Manager';
    data.basics.useHeadlineAsTitle = true;
    data.layout.font = 'serif';
    data.summary =
      'Office manager with 6+ years keeping fast-moving teams organized — scheduling, vendors, budgets and the hundred small things that make an office run.';
    data.experience = [
      {
        role: 'Office manager',
        company: 'The Phone Company',
        start: 'Jan 2020',
        end: '',
        current: true,
        bullets: [
          'Coordinate calendars, travel and meeting logistics for a 40-person team',
          'Manage vendor contracts and cut office supply spend by 18%',
          'Own onboarding logistics for all new hires',
        ],
      },
      {
        role: 'Administrative assistant',
        company: 'Northgate Media',
        start: '2017',
        end: '2019',
        current: false,
        bullets: ['Rebuilt the filing system — retrieval time cut in half'],
      },
    ];
    data.education = [
      {school: 'City Business College', degree: 'BA Business Administration', start: '2013', end: '2017'},
    ];
    data.skills = ['Scheduling', 'Vendor management', 'MS Office', 'Budget tracking', 'Team coordination'];
  }
  return data;
}

/** Older CVs predate firstName/lastName — derive them once on load. */
export function normalizeCvData(raw: Partial<CvData> | undefined, template: string): CvData {
  const base = emptyCvData(template);
  const data: CvData = {
    ...base,
    ...(raw ?? {}),
    basics: {...base.basics, ...(raw?.basics ?? {})},
    layout: {...base.layout, ...(raw?.layout ?? {})},
  };
  if (!data.basics.firstName && !data.basics.lastName && data.basics.fullName) {
    const [first, ...rest] = data.basics.fullName.split(' ');
    data.basics.firstName = first ?? '';
    data.basics.lastName = rest.join(' ');
  }
  data.basics.fullName = `${data.basics.firstName} ${data.basics.lastName}`.trim() || data.basics.fullName;
  return data;
}

export const SAMPLE_CV: CvData = {
  basics: {
    ...emptyCvData().basics,
    fullName: 'Alex Rivera',
    firstName: 'Alex',
    lastName: 'Rivera',
    headline: 'Product Designer',
    email: 'alex@risette.dev',
    phone: '+34 600 000 000',
    location: 'Madrid',
    country: 'Spain',
  },
  summary:
    'Product designer with 6 years shipping design systems and consumer apps. I turn messy requirements into interfaces people actually use.',
  experience: [
    {
      company: 'Nordwind Labs',
      role: 'Senior Product Designer',
      start: '2022',
      end: '',
      current: true,
      bullets: [
        'Led redesign of onboarding — activation up 23%',
        'Built the design system used by 4 product teams',
      ],
    },
    {
      company: 'Brightcart',
      role: 'UI Designer',
      start: '2019',
      end: '2022',
      current: false,
      bullets: ['Designed checkout flow used by 2M shoppers'],
    },
  ],
  education: [
    {school: 'UCM Madrid', degree: 'BA Graphic Design', start: '2015', end: '2019'},
  ],
  skills: ['Figma', 'Design systems', 'Prototyping', 'Accessibility', 'User research'],
  layout: emptyCvData().layout,
};

export const FONT_OPTIONS = [
  {id: 'sans', label: 'Geist'},
  {id: 'ui', label: 'Rund'},
  {id: 'serif', label: 'Zilla Slab'},
  {id: 'instrument', label: 'Instrument'},
  {id: 'arial', label: 'Arial'},
  {id: 'georgia', label: 'Georgia'},
  {id: 'times', label: 'Times'},
  {id: 'trebuchet', label: 'Trebuchet'},
  {id: 'mono', label: 'Mono'},
] as const;
export const SPACING_OPTIONS = ['compact', 'normal', 'roomy'] as const;
export const PAD_OPTIONS = ['compact', 'standard', 'roomy'] as const;
export const SIZE_OPTIONS = ['small', 'medium', 'large'] as const;
export const ACCENTS = [
  '#18181b', '#027564', '#ab0300', '#1d4ed8', '#7c3aed', '#b45309',
  '#ffd900', '#db2777', '#0891b2', '#65a30d', '#ea580c', '#475569',
];
