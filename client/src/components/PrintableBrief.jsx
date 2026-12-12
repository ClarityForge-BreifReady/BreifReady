// Hidden on screen. The @media print stylesheet shows ONLY this, which is what becomes the PDF.
export default function PrintableBrief({ brief, originalRequest }) {
  const L = (k) => (Array.isArray(brief?.[k]) ? brief[k] : []);
  const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <article className="print-only print-doc">
      <p className="print-brand">BriefReady · Project brief</p>
      <h1>{brief.projectTitle || 'Project brief'}</h1>
      <p className="print-meta">
        Generated {date} · Risk level: <strong>{String(brief.riskLevel || 'n/a').toUpperCase()}</strong>
        {brief.riskReason ? ` — ${brief.riskReason}` : ''}
      </p>
      {brief.summary && <p className="print-summary">{brief.summary}</p>}

      <h2>Confirmed requirements ({L('confirmed').length})</h2>
      {L('confirmed').length ? (
        <table>
          <thead><tr><th>#</th><th>Requirement</th><th>Quoted from request</th><th>Category</th></tr></thead>
          <tbody>
            {L('confirmed').map((x, i) => (
              <tr key={i}><td>{i + 1}</td><td>{x.item}</td><td>{x.source ? `“${x.source}”` : '—'}</td><td>{x.category || '—'}</td></tr>
            ))}
          </tbody>
        </table>
      ) : <p className="print-none">Nothing could be confirmed from the request as written.</p>}

      <h2>Unclear items ({L('unclear').length})</h2>
      {L('unclear').length ? (
        <table>
          <thead><tr><th>#</th><th>Item</th><th>Why it is unclear</th><th>Suggested clarification</th></tr></thead>
          <tbody>
            {L('unclear').map((x, i) => (
              <tr key={i}><td>{i + 1}</td><td>{x.item}</td><td>{x.reason || '—'}</td><td>{x.suggestion || '—'}</td></tr>
            ))}
          </tbody>
        </table>
      ) : <p className="print-none">None.</p>}

      <h2>Missing decisions ({L('missing').length})</h2>
      {L('missing').length ? (
        <table>
          <thead><tr><th>#</th><th>Missing decision</th><th>Impact</th><th>Priority</th></tr></thead>
          <tbody>
            {L('missing').map((x, i) => (
              <tr key={i}><td>{i + 1}</td><td>{x.item}</td><td>{x.impact || '—'}</td><td>{x.priority || '—'}</td></tr>
            ))}
          </tbody>
        </table>
      ) : <p className="print-none">None.</p>}

      <h2>Deliverables checklist</h2>
      {L('checklist').length ? (
        <ul className="print-check">
          {L('checklist').map((t, i) => (
            <li key={i}>{t.done ? '☑' : '☐'} {t.task}{t.status === 'tbc' ? ' (to be confirmed)' : ''}</li>
          ))}
        </ul>
      ) : <p className="print-none">None.</p>}

      <h2>Questions for the client</h2>
      {L('questions').length ? (
        <ol>
          {L('questions').map((q, i) => (
            <li key={i}>{q.question}{q.priority ? ` (${q.priority} priority)` : ''}</li>
          ))}
        </ol>
      ) : <p className="print-none">None.</p>}

      {L('vagueTerms').length > 0 && (
        <>
          <h2>Vague terms to define</h2>
          <ul>
            {L('vagueTerms').map((v, i) => (
              <li key={i}><strong>{v.term}</strong>{v.suggestion ? ` — ${v.suggestion}` : ''}</li>
            ))}
          </ul>
        </>
      )}

      {originalRequest && (
        <>
          <h2>Original request</h2>
          <blockquote>{originalRequest}</blockquote>
        </>
      )}
      <p className="print-foot">Generated with BriefReady. Review every item before sending it to a client.</p>
    </article>
  );
}