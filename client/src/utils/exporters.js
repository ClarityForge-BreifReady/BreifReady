const cell = (s) =>
  (Array.isArray(s) ? s.join('; ') : String(s ?? '')).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim() || '—';
const COV = { covered: '✅ settled', partial: '◐ partly settled', missing: '❌ not mentioned' };

export function slugify(text) {
  return (
    String(text || 'brief')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'brief'
  );
}

export function briefToMarkdown(brief, originalRequest = '') {
  const b = brief || {};
  const list = (k) => (Array.isArray(b[k]) ? b[k] : []);
  const table = (title, head, rows, empty) => {
    const out = [`## ${title}`, ''];
    if (rows.length) {
      out.push(`| # | ${head.join(' | ')} |`, `|---|${head.map(() => '---').join('|')}|`);
      rows.forEach((r, i) => out.push(`| ${i + 1} | ${r.map(cell).join(' | ')} |`));
    } else out.push(empty);
    out.push('');
    return out;
  };

  const L = [`# ${b.projectTitle || 'Project Brief'}`, ''];
  L.push(`**Risk level:** ${String(b.riskLevel || 'n/a').toUpperCase()}${b.riskReason ? ` — ${b.riskReason}` : ''}`);
  if (b.projectType) L.push(`**Project type:** ${b.projectType}`);
  L.push('');
  if (b.summary) L.push(`> ${b.summary}`, '');

  if (list('coverage').length)
    L.push(...table('What the request settles', ['Area', 'Status', 'Note'], list('coverage').map((x) => [x.area, COV[x.status] || x.status, x.note]), ''));

  L.push(...table('Confirmed requirements', ['Requirement', 'Source quote', 'Done when'],
    list('confirmed').map((x) => [x.item, x.source ? `"${x.source}"` : '', x.acceptance]),
    '_Nothing could be confirmed from the request as written._'));
  L.push(...table('Unclear items', ['Item', 'Why it is unclear', 'Possible readings', 'Ask the client'],
    list('unclear').map((x) => [x.item, x.reason, x.interpretations, x.askClient || x.suggestion]), '_None._'));
  L.push(...table('Missing decisions', ['Missing decision', 'Impact', 'Options to offer', 'Priority'],
    list('missing').map((x) => [x.item, x.impact, x.options, x.priority]), '_None._'));

  L.push('## Deliverables checklist', '');
  if (list('checklist').length)
    list('checklist').forEach((t) => L.push(`- [${t.done ? 'x' : ' '}] ${t.task}${t.status === 'tbc' ? ' _(to be confirmed)_' : ''}`));
  else L.push('_None._');
  L.push('');

  L.push('## Questions for the client', '');
  if (list('questions').length)
    list('questions').forEach((q, i) => {
      L.push(`${i + 1}. ${q.question}${q.priority ? ` _(${q.priority} priority)_` : ''}`);
      if (q.answer && q.answer.trim()) L.push(`   - **Client's answer:** ${q.answer.trim().replace(/\n+/g, ' ')}`);
    });
  else L.push('_None._');
  L.push('');

  if (list('vagueTerms').length) {
    L.push('## Vague terms to define', '');
    list('vagueTerms').forEach((v) => L.push(`- **${v.term}**${v.suggestion ? ` — ${v.suggestion}` : ''}`));
    L.push('');
  }
  if (originalRequest) {
    L.push('## Original request', '');
    originalRequest.split('\n').forEach((line) => L.push(`> ${line}`));
    L.push('');
  }
  L.push('---', '_Generated with BriefReady. Review every item before sending it to a client._', '');
  return L.join('\n');
}

export function questionsToEmail(questions, title) {
  const qs = (questions || []).map((q, i) => `${i + 1}. ${q.question}`).join('\n');
  return `Hi,\n\nThanks for sending over the details${
    title ? ` for "${title}"` : ''
  }. Before I start, could you help me clarify a few points?\n\n${qs}\n\nOnce I have your answers I can confirm the scope and timeline.\n\nThanks!`;
}

export function downloadText(filename, content, mime = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function printBrief(title) {
  const previous = document.title;
  document.title = `BriefReady - ${title || 'Project brief'}`;
  const restore = () => {
    document.title = previous;
    window.removeEventListener('afterprint', restore);
  };
  window.addEventListener('afterprint', restore);
  window.print();
}