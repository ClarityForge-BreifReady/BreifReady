import toast from 'react-hot-toast';

export const copyToClipboard = async (text, label = 'Copied!') => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(label);
  } catch {
    // Fallback
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    toast.success(label);
  }
};

export const formatBriefAsText = (result) => {
  if (!result) return '';
  let text = `BRIEFREADY — PROJECT BRIEF\n`;
  text += `${'='.repeat(50)}\n\n`;
  text += `PROJECT: ${result.projectTitle || 'Untitled'}\n`;
  text += `RISK LEVEL: ${result.riskLevel?.toUpperCase()}\n\n`;
  text += `SUMMARY:\n${result.summary}\n\n`;

  text += `CONFIRMED REQUIREMENTS (${result.confirmed?.length || 0})\n${'-'.repeat(40)}\n`;
  result.confirmed?.forEach((c, i) => {
    text += `${i+1}. ${c.item}\n   Source: "${c.source}"\n`;
  });

  text += `\nUNCLEAR ITEMS (${result.unclear?.length || 0})\n${'-'.repeat(40)}\n`;
  result.unclear?.forEach((u, i) => {
    text += `${i+1}. ${u.item}\n   Why unclear: ${u.reason}\n   Suggestion: ${u.suggestion}\n`;
  });

  text += `\nMISSING DECISIONS (${result.missing?.length || 0})\n${'-'.repeat(40)}\n`;
  result.missing?.forEach((m, i) => {
    text += `${i+1}. ${m.item} [${m.priority?.toUpperCase()}]\n   Impact: ${m.impact}\n`;
  });

  text += `\nCLIENT QUESTIONS\n${'-'.repeat(40)}\n`;
  result.questions?.forEach((q, i) => {
    text += `${i+1}. ${q.question}\n`;
  });

  return text;
};