import { getFindings } from './getFindings.js'
import useApi from './useApi.js'

function Findings({ query }) {
  const skills = useApi(`/api/skills?${query}`)
  const levels = useApi(`/api/levels?${query}`)
  const locations = useApi(`/api/locations?${query}`)
  const companies = useApi(`/api/companies?${query}`)

  const results = [skills, levels, locations, companies]
  if (results.some((result) => result.error)) {
    return null
  }

  const findings = results.some((result) => result.isLoading)
    ? ['Updating...']
    : getFindings({
        skills: skills.data,
        levels: levels.data,
        locations: locations.data,
        companies: companies.data,
      })

  return (
    <section className="card findings">
      <h2>Key findings</h2>
      <ul>
        {findings.map((finding) => (
          <li key={finding}>{finding}</li>
        ))}
      </ul>
    </section>
  )
}

export default Findings