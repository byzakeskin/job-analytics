import { useEffect, useState } from 'react'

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

  return (
    <main>
      <h1>JobAnalytics</h1>
      {error && <p>{error}</p>}
      <ol>
        {skills.slice(0, 10).map((item) => (
          <li key={item.skill}>
            {item.skill}: {item.share}% ({item.total} postings)
          </li>
        ))}
      </ol>
    </main>
  )
}

export default App