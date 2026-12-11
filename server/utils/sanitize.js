const MAX_CHARS = 5000;
const MIN_CHARS = 10;
const MIN_WORDS = 3;

function sanitizeRequest(input) {
  if (typeof input !== 'string') {
    return { ok: false, error: 'Please send the project request as text.' };
  }

  const cleaned = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '') // control characters
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();

  if (cleaned.length < MIN_CHARS) {
    return { ok: false, error: 'That is too short. Paste at least a full sentence describing the project.' };
  }
  if (cleaned.length > MAX_CHARS) {
    return {
      ok: false,
      error: `That is too long (${cleaned.length} characters). Please keep it under ${MAX_CHARS}.`,
    };
  }
  const words = cleaned.split(/\s+/).filter(Boolean).length;
  if (words < MIN_WORDS) {
    return { ok: false, error: 'Please include at least a few words describing the project.' };
  }
  return { ok: true, request: cleaned };
}

module.exports = { sanitizeRequest, MAX_CHARS };