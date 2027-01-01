import { useState } from 'react'
import AboutData from './AboutData.jsx'
import BarChart from './BarChart.jsx'
import { CHARTS } from './charts.js'
import Filters from './Filters.jsx'
import Findings from './Findings.jsx'
import PieChart from './PieChart.jsx'
import RelatedSkills from './RelatedSkills.jsx'
import SkillRings from './SkillRings.jsx'

const DATASETS = {
  linkedin: { source: 'linkedin' },
  open: { is_open: 'true' },
  upload: { source: 'upload' },
}

function Dashboard() {
  const [filters, setFilters] = useState({ dataset: 'linkedin', field: '', level: '' })

  const { dataset, ...others } = filters
  const query = new URLSearchParams({ ...DATASETS[dataset], ...others })

  return (
    <>
      <Filters filters={filters} onChange={setFilters} />
      <Findings query={query} />
      <SkillRings query={query} />
      <div className="charts">
        {CHARTS.map((chart) => {
          const Chart = chart.type === 'pie' ? PieChart : BarChart
          return (
            <Chart
              key={chart.title}
              title={chart.title}
              url={`${chart.path}?${query}`}
              toRows={chart.toRows}
              format={chart.format}
            />
          )
        })}
        <RelatedSkills query={query} />
      </div>
        <AboutData dataset={dataset} />
    </>
  )
}

export default Dashboard