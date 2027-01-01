import { useEffect, useState } from 'react'

const requests = new Map()

// Components that need the same data at the same time share one request.
function getJson(url) {
  if (!requests.has(url)) {
    const request = fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }
        return response.json()
      })
      .finally(() => requests.delete(url))
    requests.set(url, request)
  }
  return requests.get(url)
}

function useApi(url) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loadedUrl, setLoadedUrl] = useState(null)

  useEffect(() => {
    let isCurrent = true

    getJson(url)
      .then((result) => {
        if (isCurrent) {
          setData(result)
          setError(null)
          setLoadedUrl(url)
        }
      })
      .catch((error) => {
        if (isCurrent) {
          setError(error.message)
        }
      })

    return () => {
      isCurrent = false
    }
  }, [url])

  return { data, error, isLoading: loadedUrl !== url }
}

export default useApi
