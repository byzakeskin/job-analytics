const FILTER_OPTIONS = {
  dataset: [
    { value: 'linkedin', label: 'LinkedIn 2024' },
    { value: 'open', label: 'Open jobs' },
    { value: 'upload', label: 'Uploaded file' },
  ],
  field: [
    { value: '', label: 'All fields' },
    { value: 'Web', label: 'Web' },
    { value: 'Mobile', label: 'Mobile' },
    { value: 'Software', label: 'Software' },
    { value: 'Data & AI', label: 'Data & AI' },
    { value: 'DevOps & Cloud', label: 'DevOps & Cloud' },
    { value: 'Security', label: 'Security' },
    { value: 'QA & Test', label: 'QA & Test' },
  ],
  level: [
    { value: '', label: 'All levels' },
    { value: 'Junior', label: 'Junior' },
    { value: 'Mid', label: 'Mid' },
    { value: 'Senior', label: 'Senior' },
  ],
}

function Filters({ filters, onChange }) {
  return Object.entries(FILTER_OPTIONS).map(([name, options]) => (
    <fieldset key={name}>
      <legend>{name}</legend>
      {options.map((option) => (
        <button
          key={option.value}
          aria-pressed={filters[name] === option.value}
          onClick={() => onChange({ ...filters, [name]: option.value })}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  ))
}

export default Filters
