import { useEffect, useState } from 'react'

function useApi(url) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loadedUrl, setLoadedUrl] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`)
        }
        return response.json()
      })
      .then((result) => {
        setData(result)
        setError(null)
        setLoadedUrl(url)
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setError(error.message)
        }
      })

    return () => controller.abort()
  }, [url])

    return { data, error, isLoading: loadedUrl !== url }
}

export default useApi