import { useState } from 'react'

import { DATASETS } from './datasets.js'
import useApi from './useApi.js'

const FILTER_OPTIONS = {
  dataset: [
    { value: 'linkedin', label: 'LinkedIn 2024' },
    { value: 'open', label: 'Open jobs' },
    { value: 'upload', label: 'Uploaded file' },
  ],
  field: [
    { value: '', label: 'All fields' },
    { value: 'Web', label: 'Web' },
    { value: 'Mobile', label: 'Mobile' },
    { value: 'Software', label: 'Software' },
    { value: 'Data & AI', label: 'Data & AI' },
    { value: 'DevOps & Cloud', label: 'DevOps & Cloud' },
    { value: 'Security', label: 'Security' },
    { value: 'QA & Test', label: 'QA & Test' },
  ],
  level: [
    { value: '', label: 'All levels' },
    { value: 'Junior', label: 'Junior' },
    { value: 'Mid', label: 'Mid' },
    { value: 'Senior', label: 'Senior' },
  ],
}

const BUTTON_COUNT = 3

const normalize = (text) => text.trim().replace(/[İı]/g, 'i').toLowerCase()
const cityName = (item) => [item.city, item.state].filter(Boolean).join(', ')

function FilterButton({ label, isActive, onClick }) {
  return (
    <button aria-pressed={isActive} onClick={onClick}>
      {label}
    </button>
  )
}

function SearchFilter({ name, allLabel, options, value, onChange }) {
  const [search, setSearch] = useState('')

  const top = options.slice(0, BUTTON_COUNT)
  const sorted = [...options].sort((a, b) => a.localeCompare(b))
  const others = sorted.filter((option) => !top.includes(option))
  const matches = sorted.filter((option) => normalize(option).startsWith(normalize(search)))
  const visible = search ? matches : ['', ...top]

  const handleSelect = (option) => {
    onChange(option)
    setSearch('')
  }

  return (
    <fieldset>
      <legend>{name}</legend>
      <input
        type="search"
        aria-label={`Search ${name}`}
        placeholder={`Search ${name}...`}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div className="options">
        {visible.map((option) => (
          <FilterButton
            key={option}
            label={option || allLabel}
            isActive={value === option}
            onClick={() => handleSelect(option)}
          />
        ))}
        {visible.length === 0 && <small>No match</small>}
      </div>
      {others.length > 0 && (
        <select
          aria-label={`More ${name} options`}
          className={others.includes(value) ? 'active' : ''}
          value={others.includes(value) ? value : ''}
          onChange={(event) => handleSelect(event.target.value)}
        >
          <option value="">More...</option>
          {others.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      )}
    </fieldset>
  )
}

function Filters({ filters, onChange }) {
  const query = new URLSearchParams(DATASETS[filters.dataset])
  const cities = useApi(`/api/locations?${query}`)
  const skills = useApi(`/api/skills?${query}`)

  const handleChange = (name, value) => {
    const reset = name === 'dataset' ? { city: '', technology: '' } : {}
    onChange({ ...filters, ...reset, [name]: value })
  }

  return (
    <>
      {Object.entries(FILTER_OPTIONS).map(([name, options]) => (
        <fieldset key={name}>
          <legend>{name}</legend>
          {options.map((option) => (
            <FilterButton
              key={option.value}
              label={option.label}
              isActive={filters[name] === option.value}
              onClick={() => handleChange(name, option.value)}
            />
          ))}
        </fieldset>
      ))}
      <SearchFilter
        name="city"
        allLabel="All cities"
        options={(cities.data ?? []).map(cityName)}
        value={filters.city}
        onChange={(value) => handleChange('city', value)}
      />
      <SearchFilter
        name="technology"
        allLabel="All technologies"
        options={(skills.data ?? []).map((item) => item.skill)}
        value={filters.technology}
        onChange={(value) => handleChange('technology', value)}
      />
    </>
  )
}

export default Filters
