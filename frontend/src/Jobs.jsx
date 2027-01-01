import { useState } from 'react'

import { plural } from './charts.js'
import useApi from './useApi.js'

function SkillTag({ name, phrase }) {
  const isDifferent = phrase && phrase.toLowerCase() !== name.toLowerCase()

  return (
    <span>
      {name}
      {isDifferent && <small> “{phrase}”</small>}
    </span>
  )
}

function Jobs() {
  const [search, setSearch] = useState({ title: '', location: '', skill: '', level: '' })
  const { data: skills } = useApi('/api/skills?is_open=true')
  const { data: jobs, error } = useApi(`/api/jobs?${new URLSearchParams(search)}`)

  const handleChange = (event) => {
    setSearch({ ...search, [event.target.name]: event.target.value })
  }

  return (
    <>
      <div className="filters">
        <label>
          Position
          <input
            name="title"
            value={search.title}
            onChange={handleChange}
            placeholder="e.g. backend"
          />
        </label>
        <label>
          Location
          <input
            name="location"
            value={search.location}
            onChange={handleChange}
            placeholder="e.g. Istanbul"
          />
        </label>
        <label>
          Skill
          <select name="skill" value={search.skill} onChange={handleChange}>
            <option value="">All skills</option>
            {skills?.map((item) => (
              <option key={item.skill}>{item.skill}</option>
            ))}
          </select>
        </label>
        <label>
          Level
          <select name="level" value={search.level} onChange={handleChange}>
            <option value="">All levels</option>
            <option>Junior</option>
            <option>Mid</option>
            <option>Senior</option>
          </select>
        </label>
      </div>
      {error && <p>{error}</p>}
      {jobs && <p>{plural(jobs.length, 'open job')}</p>}
      <ul className="jobs">
        {jobs?.map((job) => (
          <li key={job.id} className="card">
            <h2>
              <a href={job.url} target="_blank" rel="noreferrer">
                {job.title}
              </a>
            </h2>
            <p>
              {[job.company, job.location, job.level, job.posted_at].filter(Boolean).join(' · ')}
            </p>
            <div className="tags">
              {job.skills.map((skill) => (
                <SkillTag key={skill.name} {...skill} />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Jobs
