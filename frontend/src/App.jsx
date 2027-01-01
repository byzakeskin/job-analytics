import { useState } from 'react'

import Dashboard from './Dashboard.jsx'
import Filters from './Filters.jsx'
import Jobs from './Jobs.jsx'
import Upload from './Upload.jsx'

const PAGES = {
  Dashboard: Dashboard,
  'Open jobs': Jobs,
  'Upload file': Upload,
}

function App() {
  const [page, setPage] = useState('Dashboard')
  const [filters, setFilters] = useState({
    dataset: 'linkedin',
    field: '',
    level: '',
    city: '',
    technology: '',
  })
  const Page = PAGES[page]

  return (
    <div className="layout">
      <aside className="sidebar">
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
        {page === 'Dashboard' && <Filters filters={filters} onChange={setFilters} />}
        <footer>
          <b>Beyza Nur Keskin</b>
          <span>İleri Programlama</span>
          <span>Doç. Dr. Celal Onur Gökçe</span>
          <span>Afyon Kocatepe Üniversitesi</span>
        </footer>
      </aside>
      <main>
        <Page filters={filters} />
      </main>
    </div>
  )
}

export default App
