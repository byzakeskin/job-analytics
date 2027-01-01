import Plotly from 'plotly.js-basic-dist-min'
import { useEffect, useRef } from 'react'

import useApi from './useApi.js'

const ROW_HEIGHT = 28

function BarChart({ title, url, toRows, format, children }) {
  const chartRef = useRef(null)
    const { data, error, isLoading } = useApi(url)

  useEffect(() => {
    if (!data || !chartRef.current) {
      return
    }

    const rows = toRows(data)
    const trace = {
      type: 'bar',
      orientation: 'h',
      x: rows.map((row) => row.value),
      y: rows.map((row) => row.label),
      text: rows.map((row) => format(row.value)),
      textposition: 'outside',
      cliponaxis: false,
      hovertext: rows.map((row) => row.hover),
      hoverinfo: 'text',
      marker: { color: '#e58fb0', cornerradius: 4 },
    }
    const layout = {
      height: rows.length * ROW_HEIGHT + 20,
      margin: { t: 10, r: 70, b: 10, l: 10 },
      bargap: 0.35,
      font: { family: 'system-ui, sans-serif', size: 14, color: '#191919' },
      xaxis: { visible: false, fixedrange: true },
      yaxis: {
        type: 'category',
        autorange: 'reversed',
        automargin: true,
        fixedrange: true,
        ticksuffix: '  ',
      },
    }
    Plotly.react(chartRef.current, [trace], layout, {
      displayModeBar: false,
      responsive: true,
    })
  }, [data, toRows, format])

  const isEmpty = data && toRows(data).length === 0

  return (
      <section className={isLoading ? 'card loading' : 'card'}>
      <h2>{title}</h2>
      {children}
      {error && <p>{error}</p>}
      {isEmpty && <p>No data for these filters.</p>}
      {!isEmpty && <div ref={chartRef} />}
    </section>
  )
}

export default BarChart