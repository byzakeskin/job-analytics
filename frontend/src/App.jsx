import { useEffect, useState } from 'react'

import BarChart from './BarChart.jsx'
import Filters from './Filters.jsx'

const DATASETS = {
  linkedin: { source: 'linkedin' },
  open: { is_open: 'true' },
}

function App() {
  const [filters, setFilters] = useState({ dataset: 'linkedin', field: '', level: '' })
  const [skills, setSkills] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const { dataset, ...others } = filters
    const query = new URLSearchParams({ ...DATASETS[dataset], ...others })
    const controller = new AbortController()

    fetch(`/api/skills?${query}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }
        return response.json()
      })
      .then((data) => {
        setSkills(data)
        setError(null)
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setError(error.message)
        }
      })

    return () => controller.abort()
  }, [filters])

  const topSkills = skills?.slice(0, 15)

  return (
    <main>
      <h1>JobAnalytics</h1>
      <Filters filters={filters} onChange={setFilters} />
      {error && <p>{error}</p>}
      {topSkills?.length === 0 && <p>No postings match these filters.</p>}
      {topSkills?.length > 0 && (
        <BarChart
          title="Most requested skills (% of postings)"
          labels={topSkills.map((item) => item.skill)}
          values={topSkills.map((item) => item.share)}
          hoverTexts={topSkills.map((item) => `${item.skill}: ${item.total} postings`)}
          suffix="%"
        />
      )}
    </main>
  )
}

export default App