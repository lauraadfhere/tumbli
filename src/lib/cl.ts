import type {CvData} from './cv';

export interface CoverLetterData {
  sender: {
    name: string;
    email: string;
    phone: string;
    location: string;
  };
  recipient: {
    name: string;
    company: string;
    jobTitle: string;
    location: string;
  };
  date: string;
  subject: string;
  greeting: string;
  body: string;
  closing: string;
  layout: {
    font: string;
    accent: string;
  };
}

export function emptyClData(): CoverLetterData {
  return {
    sender: {name: '', email: '', phone: '', location: ''},
    recipient: {name: '', company: '', jobTitle: '', location: ''},
    date: '',
    subject: '',
    greeting: 'Dear Hiring Manager,',
    body: '',
    closing: 'Kind regards,',
    layout: {font: 'sans', accent: '#18181b'},
  };
}

export function normalizeClData(raw: Partial<CoverLetterData> | undefined): CoverLetterData {
  const base = emptyClData();
  return {
    ...base,
    ...(raw ?? {}),
    sender: {...base.sender, ...(raw?.sender ?? {})},
    recipient: {...base.recipient, ...(raw?.recipient ?? {})},
    layout: {...base.layout, ...(raw?.layout ?? {})},
  };
}

/** Build a starter letter from a CV + the job being applied to. */
export function draftLetter(cv: CvData | null, jobTitle: string, company: string): string {
  const role = jobTitle || 'the advertised position';
  const at = company ? ` at ${company}` : '';
  const top = cv?.experience[0];
  const skills = (cv?.skills ?? []).slice(0, 4).join(', ');

  const p1 = `I am writing to express my strong interest in the ${role} position${at}. With a background as ${cv?.basics.headline || 'a dedicated professional'}, I am confident I can contribute meaningfully to your team.`;

  const p2 = top
    ? `In my role as ${top.role} at ${top.company}, ${top.bullets[0] ? top.bullets[0].replace(/\.$/, '').toLowerCase().replace(/^i /, 'I ') : 'I delivered consistent results'}.${skills ? ` My core strengths include ${skills}.` : ''}`
    : `My experience has given me a solid foundation${skills ? ` in ${skills}` : ''}, and I bring a practical, results-driven approach to every project.`;

  const p3 = `I would welcome the opportunity to discuss how my experience aligns with your needs. Thank you for considering my application — I look forward to hearing from you.`;

  return [p1, p2, p3].join('\n\n');
}

// ---------- Ready-made letter presets ----------

export interface ClPreset {
  id:
    | 'professional' | 'confident' | 'pivot' | 'executive' | 'creative' | 'technical'
    | 'graduate' | 'internship' | 'remote' | 'sales' | 'referral' | 'concise';
  greeting: string;
  body: string;
  closing: string;
}

export const CL_PRESETS: ClPreset[] = [
  {
    id: 'professional',
    greeting: 'Dear Hiring Manager,',
    body: `I am writing to express my interest in the {role} position at {company}. With a track record of reliable, high-quality work, I am confident I can contribute meaningfully to your team.

In my current role I lead projects from planning through delivery, and I take pride in clear communication, careful follow-through and measurable results. I work well under pressure and adapt quickly to new priorities.

I would welcome the opportunity to discuss how my experience aligns with {company}'s goals. Thank you for your consideration — I look forward to hearing from you.`,
    closing: 'Kind regards,',
  },
  {
    id: 'confident',
    greeting: 'Dear {company} team,',
    body: `I don't just meet expectations — I raise them. Applying for the {role} role at {company} is the natural next step in a career built on results.

Over the past years I have shipped work that moved real numbers: faster delivery, happier clients and stronger teams. I learn fast, execute faster, and hold myself to a standard most job descriptions only hope for.

Let's talk. I am ready to show you exactly what I would bring to {company} in the first 90 days.`,
    closing: 'Best regards,',
  },
  {
    id: 'pivot',
    greeting: 'Dear Hiring Manager,',
    body: `Changing fields is a deliberate choice, and I am applying for {role} at {company} because this is where my skills matter most.

My background has given me something specialists often lack: perspective. I have learned to adapt quickly, master new domains and translate experience across contexts — the same discipline I will bring to this role every day.

I would love to discuss how my trajectory and motivation can serve your team. Thank you for considering my application.`,
    closing: 'Sincerely,',
  },
  {
    id: 'executive',
    greeting: 'Dear Search Committee,',
    body: `For over a decade I have led teams and initiatives that deliver measurable growth, and the {role} opening at {company} is precisely the kind of challenge I am built for.

In senior roles I have owned strategy, budgets and cross-functional delivery — translating board-level goals into operating plans and results. I am known for decisive leadership, honest reporting and building teams that outlast any single project.

I would welcome a confidential conversation about {company}'s direction and where I can add the most value. Thank you for your consideration.`,
    closing: 'Respectfully,',
  },
  {
    id: 'creative',
    greeting: 'Hello {company} team,',
    body: `Good work should feel inevitable — and that is the standard I bring to everything I make. When I saw the {role} role at {company}, it felt like a brief written for me.

My practice mixes craft and curiosity: strong concepts, clean execution, and an obsession with the details most people scroll past. I have shipped campaigns, products and identities for teams that care about quality — and I collaborate like it is a craft of its own.

I would love to show you the work and talk through how I think. Portfolio and references are ready whenever you are.`,
    closing: 'Creatively yours,',
  },
  {
    id: 'technical',
    greeting: 'Dear Hiring Manager,',
    body: `I am applying for the {role} position at {company}. As an engineer I care about two things above all: systems that stay reliable under load, and code the next person can actually read.

My recent work spans design, implementation and operations — shipping features, killing tech debt and automating the boring parts. I document as I go, test what matters, and treat performance as a feature.

I would be glad to walk through real examples of systems I have built and discuss {company}'s technical roadmap. Thank you for your time.`,
    closing: 'Best regards,',
  },
  {
    id: 'graduate',
    greeting: 'Dear Hiring Manager,',
    body: `As a recent graduate eager to turn strong academic foundations into real-world impact, I was excited to find the {role} opening at {company}.

During my studies I led projects that demanded research, discipline and teamwork — and I sought out internships and side projects to learn how theory survives contact with real constraints. I pick things up fast and I am not afraid to ask the right questions.

I would love the chance to grow at {company} and prove what I can do. Thank you for considering my application.`,
    closing: 'Kind regards,',
  },
  {
    id: 'internship',
    greeting: 'Dear Internship Coordinator,',
    body: `I am writing to apply for the {role} internship at {company}. I am looking for a place to contribute real work while learning from people who are excellent at what they do.

I bring energy, preparation and a habit of finishing what I start. I have balanced coursework, projects and responsibilities, and I show up ready — with research done and questions prepared.

An internship at {company} would be a genuine privilege. I would welcome the chance to discuss how I can be useful from week one.`,
    closing: 'Sincerely,',
  },
  {
    id: 'remote',
    greeting: 'Dear {company} team,',
    body: `I am excited to apply for the remote {role} position at {company}. I have worked distributed for years, and I know that great remote work is a discipline, not a perk.

I am rigorous about async communication: clear writing, proactive updates, and documentation that lets the team move without waiting on me. I keep overlap hours sacred and timezone differences honest.

I would love to discuss how I work and what I could contribute to {company} from day one — wherever I happen to be sitting.`,
    closing: 'Best regards,',
  },
  {
    id: 'sales',
    greeting: 'Dear Hiring Manager,',
    body: `Numbers talk, so let me lead with them: I have consistently over-delivered on targets, and I am ready to do the same as your next {role} at {company}.

I sell the way good pipelines are built — qualification, honest discovery and relentless follow-up. I keep the CRM clean, the forecast honest and the customer at the center of every deal.

Let me show you what I would do with your territory, your funnel and your targets. I will bring the same energy to this conversation that I bring to every quarter.`,
    closing: 'Regards,',
  },
  {
    id: 'referral',
    greeting: 'Dear {company} team,',
    body: `A colleague who knows my work suggested I reach out about the {role} position at {company} — and after researching your team, I understand why they thought of me.

My experience lines up closely with what you are building: I have owned similar problems end-to-end, worked inside comparable teams, and delivered outcomes I am happy to detail. Referrals carry trust, and I intend to justify it.

I would welcome a conversation at your convenience. Thank you for considering my application.`,
    closing: 'Kind regards,',
  },
  {
    id: 'concise',
    greeting: 'Dear Hiring Manager,',
    body: `I am applying for {role} at {company}. I have the experience, the pace and the discipline this role requires — and I can prove it in a single conversation.

I would welcome 20 minutes to show you why. Thank you for your consideration.`,
    closing: 'Sincerely,',
  },
];

/** Fill a preset's {role}/{company} placeholders with the letter's recipient. */
export function applyPreset(
  preset: ClPreset,
  jobTitle: string,
  company: string,
): {greeting: string; body: string; closing: string} {
  const fill = (s: string) =>
    s
      .replaceAll('{role}', jobTitle || 'this position')
      .replaceAll('{company}', company || 'your company');
  return {greeting: fill(preset.greeting), body: fill(preset.body), closing: preset.closing};
}
