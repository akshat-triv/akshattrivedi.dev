export interface SocialLink {
  label: string
  href: string
}

export const socialLinks = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/akshat-trivedi-18b8301a5',
  },
  {
    label: 'Medium',
    href: 'https://akshattriv.medium.com',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/akshat-triv',
  },
] as const satisfies readonly SocialLink[]

export type SocialLinkLabel = (typeof socialLinks)[number]['label']
