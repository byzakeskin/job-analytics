import { useState } from 'react'

const MAX_SIZE = 50 * 1024 * 1024

async function uploadFile(file) {
  if (file.size > MAX_SIZE) {
    throw new Error('The file is larger than 50 MB.')
  }

  const body = new FormData()
  body.append('file', file)
  const response = await fetch('/api/upload', { method: 'POST', body })

  if (!response.ok && response.status !== 400) {
    throw new Error(`Request failed: ${response.status}`)
  }
  const result = await response.json()
  if (result.error) {
    throw new Error(result.error)
  }
  return result
}

function Upload() {
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsUploading(true)
    setMessage('Uploading...')
    try {
      const { total, saved } = await uploadFile(file)
      setMessage(
        `Saved ${saved} of ${total} postings. Choose "Uploaded file" on the dashboard to see them.`,
      )
    } catch (error) {
      setMessage(error.message)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <section className="card upload">
      <h2>Upload job postings</h2>
      <p>
        Choose a .csv or .xlsx file (up to 50 MB) with the columns <b>title</b> and{' '}
        <b>description</b>.
      </p>
      <p>
        Optional columns: company, location, experience_level, min_salary, med_salary, max_salary,
        pay_period, currency.
      </p>
      <p>
        Only software job postings are saved, without duplicates. A new file replaces the previous
        one.
      </p>
      <form onSubmit={handleSubmit}>
        <input
          type="file"
          accept=".csv,.xlsx"
          aria-label="Job postings file"
          onChange={(event) => setFile(event.target.files[0] ?? null)}
        />
        <button disabled={!file || isUploading}>Upload</button>
      </form>
      <p role="status">{message}</p>
    </section>
  )
}

export default Upload
