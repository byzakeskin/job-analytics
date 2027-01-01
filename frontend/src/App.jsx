import { useState } from 'react'

import Bubbles from './Bubbles.jsx'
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

  const isDashboard = page === 'Dashboard'
  const logo = (
    <h1>
      Job<span>Analytics</span>
    </h1>
  )

  return (
    <div className="layout">
      {isDashboard && (
        <aside className="sidebar">
          {logo}
          <Filters filters={filters} onChange={setFilters} />
        </aside>
      )}
      <div className="content">
        <Bubbles />
        <main>
          <header>
            {!isDashboard && logo}
            <nav className="tabs glass">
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
          </header>
          <Page filters={filters} />
        </main>
      </div>
      <footer className="glass">
        <b>Beyza Nur Keskin</b>
        <span>İleri Programlama</span>
        <span>Doç. Dr. Celal Onur Gökçe</span>
        <span>Afyon Kocatepe Üniversitesi</span>
      </footer>
    </div>
  )
}

export default App
