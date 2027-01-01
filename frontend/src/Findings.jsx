import { getFindings, getHeadline } from './getFindings.js'
import useApi from './useApi.js'

function Findings({ query, filters }) {
  const skills = useApi(`/api/skills?${query}`)
  const levels = useApi(`/api/levels?${query}`)
  const locations = useApi(`/api/locations?${query}`)
  const companies = useApi(`/api/companies?${query}`)

  const results = [skills, levels, locations, companies]
  if (results.some((result) => result.error)) {
    return null
  }

  const isLoading = results.some((result) => result.isLoading)
  const headline = isLoading
    ? { text: 'Updating...' }
    : getHeadline({ skills: skills.data, levels: levels.data, filters })
  const findings = isLoading
    ? ['Updating...']
    : getFindings({
        skills: skills.data,
        levels: levels.data,
        locations: locations.data,
        companies: companies.data,
        filters,
      })

  return (
    <>
      {headline && (
        <section className="headline">
          <h2>{headline.text}</h2>
          <p>{headline.note}</p>
        </section>
      )}
      <section className="card findings">
        <h2>Key findings</h2>
        <ul>
          {findings.map((finding) => (
            <li key={finding}>{finding}</li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default Findings
