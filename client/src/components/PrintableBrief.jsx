export default function PrintableBrief({ brief, originalRequest }) {
  const L = (k) => (Array.isArray(brief?.[k]) ? brief[k] : []);
  const join = (a) => (Array.isArray(a) && a.length ? a.join(' · ') : '—');
  const date = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  const COV = { covered: '✓ settled', partial: '◐ partly', missing: '✕ not mentioned' };

  return (
    <article className="print-only print-doc">
      <p className="print-brand">BriefReady · Project brief</p>
      <h1>{brief.projectTitle || 'Project brief'}</h1>
      <p className="print-meta">
        Generated {date}{brief.projectType ? ` · ${brief.projectType}` : ''} · Risk level: <strong>{String(brief.riskLevel || 'n/a').toUpperCase()}</strong>
        {brief.riskReason ? ` — ${brief.riskReason}` : ''}
      </p>
      {brief.summary && <p className="print-summary">{brief.summary}</p>}

      {L('coverage').length > 0 && (
        <>
          <h2>What the request settles</h2>
          <table><thead><tr><th>Area</th><th>Status</th><th>Note</th></tr></thead>
            <tbody>{L('coverage').map((x, i) => (<tr key={i}><td>{x.area}</td><td>{COV[x.status] || x.status}</td><td>{x.note || '—'}</td></tr>))}</tbody></table>
        </>
      )}

      <h2>Confirmed requirements ({L('confirmed').length})</h2>
      {L('confirmed').length ? (
        <table><thead><tr><th>#</th><th>Requirement</th><th>Quoted from request</th><th>Done when</th></tr></thead>
          <tbody>{L('confirmed').map((x, i) => (<tr key={i}><td>{i + 1}</td><td>{x.item}</td><td>{x.source ? `“${x.source}”` : '—'}</td><td>{x.acceptance || '—'}</td></tr>))}</tbody></table>
      ) : <p className="print-none">Nothing could be confirmed from the request as written.</p>}

      <h2>Unclear items ({L('unclear').length})</h2>
      {L('unclear').length ? (
        <table><thead><tr><th>#</th><th>Item</th><th>Why unclear</th><th>Could mean</th><th>Ask the client</th></tr></thead>
          <tbody>{L('unclear').map((x, i) => (<tr key={i}><td>{i + 1}</td><td>{x.item}</td><td>{x.reason || '—'}</td><td>{join(x.interpretations)}</td><td>{x.askClient || x.suggestion || '—'}</td></tr>))}</tbody></table>
      ) : <p className="print-none">None.</p>}

      <h2>Missing decisions ({L('missing').length})</h2>
      {L('missing').length ? (
        <table><thead><tr><th>#</th><th>Missing decision</th><th>Impact</th><th>Options to offer</th><th>Priority</th></tr></thead>
          <tbody>{L('missing').map((x, i) => (<tr key={i}><td>{i + 1}</td><td>{x.item}</td><td>{x.impact || '—'}</td><td>{join(x.options)}</td><td>{x.priority || '—'}</td></tr>))}</tbody></table>
      ) : <p className="print-none">None.</p>}

      <h2>Deliverables checklist</h2>
      {L('checklist').length ? (
        <ul className="print-check">{L('checklist').map((t, i) => (<li key={i}>{t.done ? '☑' : '☐'} {t.task}{t.status === 'tbc' ? ' (to be confirmed)' : ''}</li>))}</ul>
      ) : <p className="print-none">None.</p>}

      <h2>Questions for the client</h2>
      {L('questions').length ? (
        <ol>{L('questions').map((q, i) => (
          <li key={i}>{q.question}{q.priority ? ` (${q.priority} priority)` : ''}
            {q.answer && q.answer.trim() ? <div className="print-answer"><strong>Client’s answer:</strong> {q.answer}</div> : null}
          </li>))}</ol>
      ) : <p className="print-none">None.</p>}

      {L('vagueTerms').length > 0 && (
        <>
          <h2>Vague terms to define</h2>
          <ul>{L('vagueTerms').map((v, i) => (<li key={i}><strong>{v.term}</strong>{v.suggestion ? ` — ${v.suggestion}` : ''}</li>))}</ul>
        </>
      )}
      {originalRequest && (<><h2>Original request</h2><blockquote>{originalRequest}</blockquote></>)}
      <p className="print-foot">Generated with BriefReady. Review every item before sending it to a client.</p>
    </article>
  );
}