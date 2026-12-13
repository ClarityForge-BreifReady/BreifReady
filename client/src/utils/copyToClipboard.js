import toast from 'react-hot-toast';

export async function copyToClipboard(text, label = 'Copied!') {
  const value = String(text ?? '');
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
    } else {
      const el = document.createElement('textarea');
      el.value = value;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      if (!ok) throw new Error('copy failed');
    }
    toast.success(label, { id: 'copy' });
    return true;
  } catch {
    toast.error('Could not copy automatically. Please select the text and copy it manually.', { id: 'copy' });
    return false;
  }
}

export function formatBriefAsText(brief) {
  const b = brief || {};
  const list = (k) => (Array.isArray(b[k]) ? b[k] : []);
  const bar = '-'.repeat(40);
  let t = `BRIEFREADY - PROJECT BRIEF\n${'='.repeat(50)}\n\n`;
  t += `PROJECT: ${b.projectTitle || 'Untitled'}${b.projectType ? ` (${b.projectType})` : ''}\n`;
  t += `RISK LEVEL: ${String(b.riskLevel || 'n/a').toUpperCase()}${b.riskReason ? ` - ${b.riskReason}` : ''}\n`;
  t += `\nSUMMARY:\n${b.summary || ''}\n`;

  if (list('coverage').length) {
    t += `\nWHAT THE REQUEST SETTLES\n${bar}\n`;
    list('coverage').forEach((c) => { t += `- ${c.area}: ${c.status}${c.note ? ` (${c.note})` : ''}\n`; });
  }
  t += `\nCONFIRMED REQUIREMENTS (${list('confirmed').length})\n${bar}\n`;
  list('confirmed').forEach((c, i) => {
    t += `${i + 1}. ${c.item}\n`;
    if (c.detail) t += `   ${c.detail}\n`;
    t += `   Source: "${c.source || ''}"\n`;
    if (c.acceptance) t += `   Done when: ${c.acceptance}\n`;
  });
  t += `\nUNCLEAR ITEMS (${list('unclear').length})\n${bar}\n`;
  list('unclear').forEach((u, i) => {
    t += `${i + 1}. ${u.item}\n   Why unclear: ${u.reason || ''}\n`;
    if (u.interpretations?.length) t += `   Could mean: ${u.interpretations.join(' / ')}\n`;
    if (u.askClient || u.suggestion) t += `   Ask: ${u.askClient || u.suggestion}\n`;
  });
  t += `\nMISSING DECISIONS (${list('missing').length})\n${bar}\n`;
  list('missing').forEach((m, i) => {
    t += `${i + 1}. ${m.item} [${String(m.priority || '').toUpperCase()}]\n   Impact: ${m.impact || ''}\n`;
    if (m.options?.length) t += `   Options to offer: ${m.options.join(' / ')}\n`;
    if (m.askClient) t += `   Ask: ${m.askClient}\n`;
  });
  t += `\nCHECKLIST\n${bar}\n`;
  list('checklist').forEach((c) => { t += `[${c.done ? 'x' : ' '}] ${c.task}${c.status === 'tbc' ? ' (TBC)' : ''}\n`; });
  t += `\nCLIENT QUESTIONS\n${bar}\n`;
  list('questions').forEach((q, i) => {
    t += `${i + 1}. ${q.question}\n`;
    if (q.answer && q.answer.trim()) t += `   Answer: ${q.answer.trim()}\n`;
  });
  return t;
}