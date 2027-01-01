import Plotly from 'plotly.js-basic-dist-min'
import { useEffect, useRef } from 'react'

const ROW_HEIGHT = 28

function BarChart({ title, labels, values, hoverTexts, suffix = '' }) {
  const chartRef = useRef(null)

  useEffect(() => {
    const data = [
      {
        type: 'bar',
        orientation: 'h',
        x: values,
        y: labels,
        text: values.map((value) => `${value}${suffix}`),
        textposition: 'outside',
        cliponaxis: false,
        hovertext: hoverTexts,
        hoverinfo: 'text',
        marker: { color: '#257de0', cornerradius: 4 },
      },
    ]
    const layout = {
      height: labels.length * ROW_HEIGHT + 20,
      margin: { t: 10, r: 60, b: 10, l: 10 },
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
    Plotly.react(chartRef.current, data, layout, {
      displayModeBar: false,
      responsive: true,
    })
  }, [labels, values, hoverTexts, suffix])

  return (
    <section className="card">
      <h2>{title}</h2>
      <div ref={chartRef} />
    </section>
  )
}

export default BarChart