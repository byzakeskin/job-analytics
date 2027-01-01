import Plotly from 'plotly.js-basic-dist-min'
import { useEffect, useRef } from 'react'

import { COLORS } from './colors.js'
import useApi from './useApi.js'

const LEVEL_COLORS = {
  Junior: COLORS.blue,
  Mid: COLORS.red,
  Senior: COLORS.navy,
  Unknown: COLORS.cream,
}

function PieChart({ title, url, toRows }) {
  const chartRef = useRef(null)
  const { data, error, isLoading } = useApi(url)

  useEffect(() => {
    if (!data || !chartRef.current) {
      return
    }

    const rows = toRows(data)
    const trace = {
      type: 'pie',
      hole: 0.6,
      sort: false,
      direction: 'clockwise',
      labels: rows.map((row) => row.label),
      values: rows.map((row) => row.value),
      hovertext: rows.map((row) => row.hover),
      hoverinfo: 'text',
      textinfo: 'label+percent',
      textposition: 'outside',
      marker: {
        colors: rows.map((row) => LEVEL_COLORS[row.label]),
        line: { color: COLORS.navy, width: 1 },
      },
    }
    const layout = {
      height: 260,
      margin: { t: 40, r: 20, b: 40, l: 20 },
      showlegend: false,
      paper_bgcolor: 'transparent',
      font: { family: 'system-ui, sans-serif', size: 14, color: COLORS.text },
    }
    Plotly.react(chartRef.current, [trace], layout, {
      displayModeBar: false,
      responsive: true,
    })
  }, [data, toRows])

  const isEmpty = data && toRows(data).length === 0

  return (
    <section className={isLoading ? 'card loading' : 'card'}>
      <h2>{title}</h2>
      {error && <p>{error}</p>}
      {isEmpty && <p>No data for these filters.</p>}
      {!isEmpty && <div ref={chartRef} />}
    </section>
  )
}

export default PieChart
