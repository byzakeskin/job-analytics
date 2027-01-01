import AboutData from './AboutData.jsx'
import BarChart from './BarChart.jsx'
import { CHARTS } from './charts.js'
import { DATASETS } from './datasets.js'
import Findings from './Findings.jsx'
import PieChart from './PieChart.jsx'
import RelatedSkills from './RelatedSkills.jsx'
import SalaryTable from './SalaryTable.jsx'
import SkillCombinations from './SkillCombinations.jsx'
import SkillRings from './SkillRings.jsx'

function Dashboard({ filters }) {
  const { dataset, city: place, ...others } = filters
  const [city, state = ''] = place.split(', ')
  const query = new URLSearchParams({ ...DATASETS[dataset], ...others, city, state })

  return (
    <>
      <Findings query={query} filters={filters} />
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
              color={chart.color}
              isVertical={chart.type === 'column'}
              Details={chart.hasSalaryTable ? SalaryTable : null}
            />
          )
        })}
        <SkillCombinations query={query} />
        <RelatedSkills query={query} />
      </div>
        <AboutData dataset={dataset} />
    </>
  )
}

export default Dashboard