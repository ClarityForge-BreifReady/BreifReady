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
    toast.success(label);
    return true;
  } catch {
    toast.error('Could not copy automatically. Please select the text and copy it manually.');
    return false;
  }
}

export function formatBriefAsText(brief) {
  const b = brief || {};
  const list = (k) => (Array.isArray(b[k]) ? b[k] : []);
  const bar = '-'.repeat(40);
  let t = `BRIEFREADY - PROJECT BRIEF\n${'='.repeat(50)}\n\n`;
  t += `PROJECT: ${b.projectTitle || 'Untitled'}\nRISK LEVEL: ${String(b.riskLevel || 'n/a').toUpperCase()}\n`;
  if (b.riskReason) t += `${b.riskReason}\n`;
  t += `\nSUMMARY:\n${b.summary || ''}\n`;

  t += `\nCONFIRMED REQUIREMENTS (${list('confirmed').length})\n${bar}\n`;
  list('confirmed').forEach((c, i) => {
    t += `${i + 1}. ${c.item}\n   Source: "${c.source || ''}"\n`;
  });
  t += `\nUNCLEAR ITEMS (${list('unclear').length})\n${bar}\n`;
  list('unclear').forEach((u, i) => {
    t += `${i + 1}. ${u.item}\n   Why unclear: ${u.reason || ''}\n   Suggestion: ${u.suggestion || ''}\n`;
  });
  t += `\nMISSING DECISIONS (${list('missing').length})\n${bar}\n`;
  list('missing').forEach((m, i) => {
    t += `${i + 1}. ${m.item} [${String(m.priority || '').toUpperCase()}]\n   Impact: ${m.impact || ''}\n`;
  });
  t += `\nCHECKLIST\n${bar}\n`;
  list('checklist').forEach((c) => {
    t += `[${c.done ? 'x' : ' '}] ${c.task}${c.status === 'tbc' ? ' (TBC)' : ''}\n`;
  });
  t += `\nCLIENT QUESTIONS\n${bar}\n`;
  list('questions').forEach((q, i) => {
    t += `${i + 1}. ${q.question}\n`;
  });
  return t;
}