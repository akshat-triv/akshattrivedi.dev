export interface PortfolioIdentity {
  name: string
  role: string
  location: string
  intro: string
}

export interface ExpertiseCluster {
  title: string
  items: readonly string[]
}

export interface PortfolioEducation {
  institution: string
  credential: string
  field: string
  years: string
}

export interface PortfolioAbout {
  heading: string
  paragraphs: readonly string[]
  approach: string
  expertise: readonly ExpertiseCluster[]
  education: PortfolioEducation
}

export interface JourneyRole {
  id: string
  title: string
  company: string
  location: string
  start: string
  end: string
  description: string
}

export interface PortfolioJourney {
  heading: string
  lede: string
  roles: readonly JourneyRole[]
}

export interface PortfolioContact {
  heading: string
  lede: string
  /** Owner-approved public mailto address. */
  email: string
}

/**
 * Portfolio copy adapted from docs/Profile.pdf.
 * Professional Journey includes Maersk roles only—no invented metrics or employers.
 */
export const portfolio = {
  name: 'Akshat Trivedi',
  role: 'Software Engineer · Full Stack Developer',
  location: 'Bengaluru, India',
  intro:
    'Software engineer with 4+ years of experience building enterprise-scale web applications and digital platforms. At Maersk I work across the stack—from modern frontend experiences to scalable backend services, APIs, and cloud-native deployments.',
  about: {
    heading: 'About and Expertise',
    paragraphs: [
      'I develop business-critical applications used across global operations at Maersk. My work spans the full stack: modern frontend experiences, scalable backend services, API design, distributed-system integration, and cloud-native deployments.',
      'I take ownership of key features, drive technical improvements, and collaborate with cross-functional teams to ship reliable software at scale. Outside day-to-day engineering, I write about software engineering, frontend development, architecture, and developer productivity.',
    ],
    approach:
      'I care about clear architecture, thoughtful frontend craft, performance, and developer experience—building systems that stay maintainable as they grow.',
    expertise: [
      {
        title: 'Frontend',
        items: [
          'Vue.js',
          'Nuxt',
          'TypeScript',
          'JavaScript',
          'CSS',
          'Frontend architecture',
          'Performance optimization',
        ],
      },
      {
        title: 'Backend and APIs',
        items: [
          'Java',
          'Spring Boot',
          'Node.js',
          'Express',
          'REST APIs',
          'Microservices',
          'Event-driven architecture',
        ],
      },
      {
        title: 'Data and Cloud',
        items: [
          'PostgreSQL',
          'Databricks',
          'Kafka',
          'Azure',
          'Kubernetes',
          'Cloud-native deployments',
        ],
      },
    ],
    education: {
      institution: 'PSIT Kanpur (Pranveer Singh Institute of Technology)',
      credential: 'Bachelor of Technology (BTech)',
      field: 'Information Technology',
      years: '2018 – 2022',
    },
  },
  journey: {
    heading: 'Professional Journey',
    lede: 'My path at A.P. Moller - Maersk, from internship to Software Engineer.',
    roles: [
      {
        id: 'maersk-software-engineer',
        title: 'Software Engineer',
        company: 'A.P. Moller - Maersk',
        location: 'Bengaluru, Karnataka, India',
        start: 'December 2023',
        end: 'Present',
        description:
          'Build business-critical applications used across global operations, delivering full-stack work across modern frontend experiences, scalable backend services, APIs, and cloud-native deployments.',
      },
      {
        id: 'maersk-associate-software-engineer',
        title: 'Associate Software Engineer',
        company: 'A.P. Moller - Maersk',
        location: 'Bengaluru, Karnataka, India',
        start: 'July 2022',
        end: 'December 2023',
        description:
          'Took ownership of key features and collaborated with cross-functional teams to ship reliable software across the stack.',
      },
      {
        id: 'maersk-sde-intern',
        title: 'SDE Intern',
        company: 'A.P. Moller - Maersk',
        location: 'Pune Division, Maharashtra, India',
        start: 'January 2022',
        end: 'July 2022',
        description:
          'Contributed to full-stack delivery and technical improvements while learning enterprise engineering practices at Maersk.',
      },
    ],
  },
  contact: {
    heading: 'Contact / Connect',
    lede: 'Find me on LinkedIn, Medium, and GitHub—the professional profiles I maintain publicly.',
    email: 'akshattriv.iit@gmail.com',
  },
} as const satisfies PortfolioIdentity & {
  about: PortfolioAbout
  journey: PortfolioJourney
  contact: PortfolioContact
}
