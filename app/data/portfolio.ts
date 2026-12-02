export interface PortfolioIdentity {
  name: string
  role: string
  location: string
  intro: string
}

/**
 * Hero-facing identity adapted from docs/Profile.pdf.
 * Broader portfolio fields (about, journey, expertise) land in later steps.
 */
export const portfolio = {
  name: 'Akshat Trivedi',
  role: 'Software Engineer · Full Stack Developer',
  location: 'Bengaluru, India',
  intro:
    'Software engineer with 4+ years of experience building enterprise-scale web applications and digital platforms. At Maersk I work across the stack—from modern frontend experiences to scalable backend services, APIs, and cloud-native deployments.',
} as const satisfies PortfolioIdentity
