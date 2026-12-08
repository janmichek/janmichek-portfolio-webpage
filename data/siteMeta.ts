export interface SiteMeta {
  url: string
  title: string
  description: string
  role: string
  lead: string[]
  keywords: string
  jobTitle: string
}

export const siteMeta: SiteMeta = {
  url: 'https://janmichek.cz',
  title: 'Jan Michek - Senior Software Engineer | Portfolio',
  description: 'Senior software engineer with 14 years of experience building fast, accessible and thoughtful web products.',
  role: 'Senior Software Engineer',
  lead: [
    'Clarity is the feature.',
    'I design easy path through complexity',
  ],
  keywords: 'Jan Michek, senior software engineer, frontend developer, web developer, UI, UX, Vue, Nuxt, TypeScript, design systems, portfolio',
  jobTitle: 'Senior Software Engineer',
}
