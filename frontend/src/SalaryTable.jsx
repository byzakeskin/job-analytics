import { dollars } from './charts.js'

function SalaryTable({ data }) {
  const levels = data.filter((item) => item.salary_count > 0)

  return (
    <>
      <table className="salaries">
        <thead>
          <tr>
            <th scope="col">Level</th>
            <th scope="col">Median</th>
            <th scope="col">Mean</th>
            <th scope="col">Postings</th>
          </tr>
        </thead>
        <tbody>
          {levels.map((item) => (
            <tr key={item.level}>
              <th scope="row">{item.level}</th>
              <td>{dollars(item.median_salary)}</td>
              <td>{dollars(item.mean_salary)}</td>
              <td>{item.salary_count.toLocaleString('en-US')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <small>Based on postings with a salary in US dollars, converted to yearly.</small>
      </p>
    </>
  )
}

export default SalaryTable
