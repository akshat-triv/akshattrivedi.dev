import { describe, expect, it } from 'vitest'
import { portfolio } from '../../app/data/portfolio'

describe('portfolio identity', () => {
  it('exports name, role, and intro for the hero', () => {
    expect(portfolio.name).toBe('Akshat Trivedi')
    expect(portfolio.role).toMatch(/software engineer/i)
    expect(portfolio.role).toMatch(/full stack/i)
    expect(portfolio.intro.length).toBeGreaterThan(40)
    expect(portfolio.intro).toMatch(/maersk/i)
    expect(JSON.stringify(portfolio)).not.toMatch(/@/)
  })
})

describe('portfolio about and expertise', () => {
  it('exports about copy, skill clusters, and education from the resume', () => {
    expect(portfolio.about.heading).toMatch(/about/i)
    expect(portfolio.about.paragraphs.length).toBeGreaterThan(0)
    expect(portfolio.about.approach.length).toBeGreaterThan(20)
    expect(portfolio.about.expertise.length).toBeGreaterThanOrEqual(3)

    const skillLabels = portfolio.about.expertise.flatMap(cluster => [
      cluster.title,
      ...cluster.items,
    ])

    expect(skillLabels).toEqual(
      expect.arrayContaining([
        'Frontend',
        'Vue.js',
        'Nuxt',
        'TypeScript',
        'Backend and APIs',
        'Java',
        'Spring Boot',
        'Node.js',
        'Data and Cloud',
        'PostgreSQL',
        'Azure',
        'Kubernetes',
      ]),
    )

    expect(portfolio.about.education.institution).toMatch(/PSIT/i)
    expect(portfolio.about.education.field).toMatch(/information technology/i)
    expect(portfolio.about.education.years).toMatch(/2018/)
    expect(portfolio.about.education.years).toMatch(/2022/)
  })

  it('does not include email or non-Maersk employers in about data', () => {
    const serialized = JSON.stringify(portfolio.about)

    expect(serialized).not.toMatch(/@/)
    expect(serialized).not.toMatch(/gmail/i)
    expect(serialized).not.toMatch(/TalkingMart/i)
    expect(serialized).not.toMatch(/KoiReader/i)
  })
})
