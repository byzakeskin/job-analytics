import { useState } from 'react'
import BarChart from './BarChart.jsx'
import { CHARTS } from './charts.js'
import Filters from './Filters.jsx'
import RelatedSkills from './RelatedSkills.jsx'

const DATASETS = {
  linkedin: { source: 'linkedin' },
  open: { is_open: 'true' },
}

function App() {
  const [filters, setFilters] = useState({ dataset: 'linkedin', field: '', level: '' })

  const { dataset, ...others } = filters
  const query = new URLSearchParams({ ...DATASETS[dataset], ...others })

  return (
    <main>
      <h1>JobAnalytics</h1>
      <Filters filters={filters} onChange={setFilters} />
      <div className="charts">
        {CHARTS.map((chart) => (
          <BarChart
            key={chart.title}
            title={chart.title}
            url={`${chart.path}?${query}`}
            toRows={chart.toRows}
            format={chart.format}
          />
        ))}
        <RelatedSkills query={query} />
      </div>
    </main>
  )
}

export default App

