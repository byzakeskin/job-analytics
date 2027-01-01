import { plural } from './charts.js'

const MIN_POSTINGS = 30
const MIN_SALARIES = 20

const number = (value) => value.toLocaleString('en-US')

function salaryFinding(levels) {
  const [junior, senior] = ['Junior', 'Senior'].map((name) =>
    levels.find((item) => item.level === name),
  )
  if (junior.salary_count < MIN_SALARIES || senior.salary_count < MIN_SALARIES) {
    return null
  }

  const difference = Math.round((senior.median_salary / junior.median_salary - 1) * 100)
  return (
    `Median yearly salary is $${number(junior.median_salary)} for Junior and ` +
    `$${number(senior.median_salary)} for Senior postings (${difference}% difference).`
  )
}

export function getHeadline({ skills, levels, filters }) {
  if (skills.length === 0) {
    return null
  }

  const total = levels.reduce((sum, item) => sum + item.total, 0)
  const group = [filters.level, filters.field || 'software'].filter(Boolean).join(' ')
  const place = filters.city ? ` in ${filters.city}` : ''
  const condition = filters.technology ? ` that ask for ${filters.technology}` : ''
  const [top] = skills
  return {
    text: `${top.skill} is requested in ${top.share}% of ${group} postings${place}${condition}.`,
    note: `Based on ${plural(total, 'posting')}`,
  }
}

export function getFindings({ skills, levels, locations, companies, filters }) {
  const total = levels.reduce((sum, item) => sum + item.total, 0)
  if (total === 0) {
    return ['No postings match these filters.']
  }

  const findings = [
    `${plural(total, 'posting')} ${total === 1 ? 'matches' : 'match'} these filters.`,
  ]
  if (total < MIN_POSTINGS) {
    findings.push('This is a small sample, so read the percentages with care.')
  }
  if (skills.length > 1) {
    const [first, second] = skills
    const condition = filters.technology ? ` alongside ${filters.technology}` : ''
    findings.push(
      `${first.skill} is the most requested skill${condition}. ${second.skill} follows with ${second.share}%.`,
    )
  }
  findings.push(salaryFinding(levels))
  if (locations.length > 0 && !filters.city) {
    const [top] = locations
    findings.push(`${top.city} has the most postings: ${top.share}% of those with a known city.`)
  }
  if (companies.length > 0) {
    const [top] = companies
    const share = ((top.total / total) * 100).toFixed(1)
    findings.push(`${top.company} published the most postings: ${number(top.total)} (${share}%).`)
  }
  return findings.filter(Boolean)
}
