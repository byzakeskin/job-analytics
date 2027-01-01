import { plural } from './charts.js'
import useApi from './useApi.js'

function CombinationList({ title, items }) {
  return (
    <div>
      <h3>{title}</h3>
      {items.length === 0 && <span>None</span>}
      <ol>
        {items.map((item) => (
          <li key={item.skills}>
            <b>{item.skills}</b>
            <span>
              {plural(item.total, 'posting')} ({item.share}%)
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function SkillMatrix({ skills, counts }) {
  const max = Math.max(...counts.flat())

  return (
    <div className="matrix">
      <table>
        <thead>
          <tr>
            <td />
            {skills.map((skill) => (
              <th key={skill} scope="col">
                {skill}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {skills.map((skill, row) => (
            <tr key={skill}>
              <th scope="row">{skill}</th>
              {counts[row].map((count, column) => (
                <td
                  key={skills[column]}
                  style={{ background: `rgb(102 155 188 / ${15 + (count / max) * 85}%)` }}
                >
                  {count.toLocaleString('en-US')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SkillCombinations({ query }) {
  const { data, error, isLoading } = useApi(`/api/skill-combinations?${query}`)

  const className = isLoading ? 'card loading' : 'card'
  const isEmpty = data?.matrix.skills.length === 0
  const message = error ?? (isEmpty ? 'No data for these filters.' : null)

  return (
    <>
      <section className={className}>
        <h2>Most common skill combinations</h2>
        {message && <p>{message}</p>}
        {data && !message && (
          <div className="combinations">
            <CombinationList title="Two skills" items={data.pairs} />
            <CombinationList title="Three skills" items={data.triples} />
          </div>
        )}
      </section>
      <section className={className}>
        <h2>Skills in the same posting</h2>
        {message && <p>{message}</p>}
        {data && !message && (
          <>
            <SkillMatrix {...data.matrix} />
            <p>
              <small>
                Each cell shows how many postings ask for both skills. The diagonal shows the total
                for one skill.
              </small>
            </p>
          </>
        )}
      </section>
    </>
  )
}

export default SkillCombinations
