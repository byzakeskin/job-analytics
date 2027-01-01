import { useState } from 'react'

import Dashboard from './Dashboard.jsx'
import Jobs from './Jobs.jsx'
import Upload from './Upload.jsx'

const PAGES = {
  Dashboard: Dashboard,
  'Open jobs': Jobs,
  'Upload file': Upload,
}

function App() {
  const [page, setPage] = useState('Dashboard')
  const Page = PAGES[page]

  return (
    <main>
            <h1>
        Job<span>Analytics</span>
      </h1>
      <nav className="tabs">
        {Object.keys(PAGES).map((name) => (
          <button
            key={name}
            className={name === page ? 'active' : ''}
            onClick={() => setPage(name)}
          >
            {name}
          </button>
        ))}
      </nav>
      <Page />
    </main>
  )
}

export default App