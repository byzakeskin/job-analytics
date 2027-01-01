import Plotly from 'plotly.js-basic-dist-min'
import { useEffect, useRef } from 'react'

import { COLORS } from './colors.js'
import useApi from './useApi.js'

const ROW_HEIGHT = 28
const COLUMN_CHART_HEIGHT = 300
const NARROW_CHART = 400

function getLayout(isVertical, rowCount, width) {
  const isNarrow = width < NARROW_CHART
  const values = { visible: false, fixedrange: true }
  const labels = { type: 'category', automargin: true, fixedrange: true }
  const layout = {
    bargap: 0.35,
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'transparent',
    font: { family: 'system-ui, sans-serif', size: 14, color: COLORS.text },
  }

  if (isVertical) {
    return {
      ...layout,
      height: COLUMN_CHART_HEIGHT,
      bargap: rowCount < 4 ? 0.7 : 0.35,
      margin: { t: 30, r: 10, b: 10, l: 10 },
      xaxis: { ...labels, tickangle: 0, tickfont: { size: isNarrow ? 9 : 12 } },
      yaxis: values,
    }
  }
  return {
    ...layout,
    height: rowCount * ROW_HEIGHT + 20,
    margin: { t: 10, r: 70, b: 10, l: 10 },
    xaxis: values,
    yaxis: {
      ...labels,
      autorange: 'reversed',
      ticksuffix: '  ',
      tickfont: { size: isNarrow ? 12 : 14 },
    },
  }
}

function BarChart({
  title,
  url,
  toRows,
  format,
  isVertical = false,
  color = COLORS.red,
  Details,
  children,
}) {
  const chartRef = useRef(null)
  const { data, error, isLoading } = useApi(url)

  useEffect(() => {
    if (!data || !chartRef.current) {
      return
    }

    const rows = toRows(data)
    const values = rows.map((row) => row.value)
    const labels = rows.map((row) => row.label)
    const trace = {
      type: 'bar',
      orientation: isVertical ? 'v' : 'h',
      x: isVertical ? labels : values,
      y: isVertical ? values : labels,
      text: rows.map((row) => format(row.value)),
      textposition: 'outside',
      cliponaxis: false,
      hovertext: rows.map((row) => row.hover),
      hoverinfo: 'text',
      marker: { color, cornerradius: 4 },
    }
    const layout = getLayout(isVertical, rows.length, chartRef.current.clientWidth)
    Plotly.react(chartRef.current, [trace], layout, {
      displayModeBar: false,
      responsive: true,
    })
  }, [data, toRows, format, isVertical, color])

  const isEmpty = data && toRows(data).length === 0

  return (
    <section className={isLoading ? 'card loading' : 'card'}>
      <h2>{title}</h2>
      {children}
      {error && <p>{error}</p>}
      {isEmpty && <p>No data for these filters.</p>}
      {!isEmpty && <div ref={chartRef} />}
      {data && !isEmpty && Details && <Details data={data} />}
    </section>
  )
}

export default BarChart
