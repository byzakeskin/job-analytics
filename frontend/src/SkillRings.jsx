import useApi from './useApi.js'

function SkillRings({ query }) {
  const { data, isLoading } = useApi(`/api/skills?${query}`)

  if (!data || data.length === 0) {
    return null
  }

  return (
    <section className={isLoading ? 'card rings loading' : 'card rings'}>
      {data.slice(0, 3).map((item) => (
        <div key={item.skill}>
          <div
            className="ring"
            style={{
              background: `conic-gradient(var(--red) ${item.share}%, rgb(102 155 188 / 35%) 0)`,
            }}
          >
            <span>{item.share}%</span>
          </div>
          <b>{item.skill}</b>
          <small>{item.total.toLocaleString('en-US')} postings</small>
        </div>
      ))}
    </section>
  )
}

export default SkillRings
