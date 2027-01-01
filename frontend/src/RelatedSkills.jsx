import { useState } from 'react'

import BarChart from './BarChart.jsx'
import { percent, plural } from './charts.js'
import useApi from './useApi.js'

const toRows = (data) =>
  data.slice(0, 10).map((item) => ({
    label: item.target,
    value: item.confidence,
    hover: `Requested together in ${plural(item.total, 'posting')}, lift ${item.lift}`,
  }))

function RelatedSkills({ query }) {
  const [skill, setSkill] = useState('Python')
  const { data } = useApi(`/api/skills?${query}`)

  const names = new Set([skill, ...(data ?? []).map((item) => item.skill)])
  const options = [...names].sort((a, b) => a.localeCompare(b))

  return (
    <BarChart
      title={`Skills requested together with ${skill} (% of ${skill} postings)`}
      url={`/api/related-skills?${query}&skill=${encodeURIComponent(skill)}`}
      toRows={toRows}
      format={percent}
    >
      <label className="skill-select">
        Skill
        <select value={skill} onChange={(event) => setSkill(event.target.value)}>
          {options.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
    </BarChart>
  )
}

export default RelatedSkills
