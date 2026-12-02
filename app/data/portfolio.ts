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

/**
 * Portfolio copy adapted from docs/Profile.pdf.
 * Journey roles are added in a later step; do not invent employers or metrics.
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
} as const satisfies PortfolioIdentity & { about: PortfolioAbout }
