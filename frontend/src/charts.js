import { COLORS } from './colors.js'

export const percent = (value) => `${value}%`
const count = (value) => value.toLocaleString('en-US')
export const dollars = (value) => `$${value.toLocaleString('en-US')}`

export const CHARTS = [
  {
    title: 'Most requested skills (% of postings)',
    path: '/api/skills',
    format: percent,
    toRows: (data) =>
      data.slice(0, 15).map((item) => ({
        label: item.skill,
        value: item.share,
        hover: `${item.skill}: ${item.total} postings`,
      })),
  },
  {
    title: 'Postings by level',
    type: 'pie',
    path: '/api/levels',
    format: count,
    toRows: (data) =>
      data
        .filter((item) => item.total > 0)
        .map((item) => ({
          label: item.level,
          value: item.total,
          hover: `${item.level}: ${item.total} postings`,
        })),
  },
  {
    title: 'Median yearly salary by level',
    color: COLORS.navy,
    hasSalaryTable: true,
    path: '/api/levels',
    format: dollars,
    toRows: (data) =>
      data
        .filter((item) => item.salary_count > 0)
        .map((item) => ({
          label: item.level,
          value: item.median_salary,
          hover: `Based on ${item.salary_count} postings with a salary`,
        })),
  },
  {
    title: 'Top cities',
    color: COLORS.blue,
    type: 'column',
    path: '/api/locations',
    format: count,
    toRows: (data) =>
      data.slice(0, 7).map((item) => ({
        label: `${item.city} ${item.state ?? item.country}`.replaceAll(' ', '<br>'),
        value: item.total,
        hover: `${item.city}: ${item.share}% of postings with a known city`,
      })),
  },
  {
    title: 'Top companies',
    color: COLORS.maroon,
    path: '/api/companies',
    format: count,
    toRows: (data) =>
      data.slice(0, 10).map((item) => ({
        label: item.company,
        value: item.total,
        hover: `${item.total} postings, ${item.unique_titles} unique titles`,
      })),
  },
]
