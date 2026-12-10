import { describe, expect, it } from 'vitest'
import { portfolio } from '../../app/data/portfolio'

describe('portfolio identity', () => {
  it('exports name, role, and intro for the hero', () => {
    expect(portfolio.name).toBe('Akshat Trivedi')
    expect(portfolio.role).toMatch(/software engineer/i)
    expect(portfolio.role).toMatch(/full stack/i)
    expect(portfolio.intro.length).toBeGreaterThan(40)
    expect(portfolio.intro).toMatch(/maersk/i)
    expect(JSON.stringify({
      name: portfolio.name,
      role: portfolio.role,
      location: portfolio.location,
      intro: portfolio.intro,
    })).not.toMatch(/@/)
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

describe('portfolio professional journey', () => {
  it('contains exactly the three Maersk roles and zero others', () => {
    const { roles } = portfolio.journey

    expect(roles).toHaveLength(3)
    expect(roles.map(role => role.title)).toEqual([
      'Software Engineer',
      'Associate Software Engineer',
      'SDE Intern',
    ])

    for (const role of roles) {
      expect(role.company).toMatch(/maersk/i)
    }

    const serialized = JSON.stringify(portfolio.journey)
    expect(serialized).not.toMatch(/TalkingMart/i)
    expect(serialized).not.toMatch(/KoiReader/i)
    expect(serialized).not.toMatch(/@/)
  })

  it('lists roles in reverse-chronological order with resume dates', () => {
    const { roles } = portfolio.journey

    expect(roles[0]).toMatchObject({
      title: 'Software Engineer',
      start: 'December 2023',
      end: 'Present',
    })
    expect(roles[1]).toMatchObject({
      title: 'Associate Software Engineer',
      start: 'July 2022',
      end: 'December 2023',
    })
    expect(roles[2]).toMatchObject({
      title: 'SDE Intern',
      start: 'January 2022',
      end: 'July 2022',
    })
  })
})

describe('portfolio contact', () => {
  it('exports contact heading, approved email, and no resume download copy', () => {
    expect(portfolio.contact.heading).toMatch(/contact/i)
    expect(portfolio.contact.lede.length).toBeGreaterThan(20)
    expect(portfolio.contact.email).toBe('akshattriv.iit@gmail.com')

    const serialized = JSON.stringify(portfolio.contact)
    expect(serialized).not.toMatch(/mailto:/i)
    expect(serialized).not.toMatch(/resume/i)
    expect(serialized).not.toMatch(/subscribe/i)
  })
})
