import { useEffect, useState } from 'react'
import BarChart from './BarChart.jsx'

function App() {
  const [skills, setSkills] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('/api/skills?source=linkedin')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }
        return response.json()
      })
      .then(setSkills)
      .catch((error) => setError(error.message))
  }, [])

  const topSkills = skills.slice(0, 15)

  return (
    <main>
      <h1>JobAnalytics</h1>
      {error && <p>{error}</p>}
      {topSkills.length > 0 && (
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