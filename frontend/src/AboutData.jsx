const SOURCES = {
  linkedin: (
    <>
      Software job postings published on LinkedIn in April 2024, mostly in the United States.
      Source:{' '}
      <a
        href="https://www.kaggle.com/datasets/arshkon/linkedin-job-postings"
        target="_blank"
        rel="noreferrer"
      >
        LinkedIn Job Postings on Kaggle
      </a>{' '}
      (CC BY-SA 4.0).
    </>
  ),
  open: 'Open jobs from the public career pages of selected companies. They do not represent the whole market.',
  upload: 'Software job postings from the last uploaded file.',
}

function AboutData({ dataset }) {
  return (
    <section className="card about">
      <h2>About this data</h2>
      <ul>
        <li>{SOURCES[dataset]}</li>
        <li>
          Percentages show how often postings mention something. They do not show the number of
          people hired or a real skill shortage.
        </li>
        <li>
          Salaries come only from postings that state a salary in US dollars. Hourly and monthly
          amounts are converted to yearly amounts.
        </li>
        <li>
          Fields and levels are detected from job titles, and levels also from the label of the
          posting when there is one. Postings without a clear level are shown as Unknown.
        </li>
        <li>
          Skills are found by keywords. Some are inferred from phrases, such as Power BI from
          &quot;build dashboards&quot;, so a few may be wrong or missing.
        </li>
      </ul>
    </section>
  )
}

export default AboutData
