// Incremental scanner for ONE top-level JSON object arriving in chunks.
// Calls onSection(key, value) as soon as each top-level property is complete,
// so the UI can render "confirmed" while the model is still writing "unclear".
function createSectionStream(onSection) {
  let buf = '';
  let i = 0;
  let started = false;
  let finished = false;
  let depth = 0;
  let inStr = false;
  let esc = false;
  let key = null;
  let keyStart = -1;
  let valStart = -1;
  let valIsString = false;

  const emit = (end) => {
    const raw = buf.slice(valStart, end).trim();
    let value;
    try {
      value = JSON.parse(raw);
    } catch {
      value = undefined;
    }
    if (value !== undefined && key !== null) onSection(key, value);
    key = null;
    valStart = -1;
    valIsString = false;
  };

  function push(chunk) {
    if (finished) return;
    buf += chunk;

    while (i < buf.length) {
      const c = buf[i];

      if (!started) {
        // Skip anything before the first "{" (code fences, whitespace)
        if (c === '{') {
          started = true;
          depth = 1;
        }
        i++;
        continue;
      }

      if (inStr) {
        if (esc) esc = false;
        else if (c === '\\') esc = true;
        else if (c === '"') {
          inStr = false;
          if (depth === 1) {
            if (key === null && keyStart >= 0) {
              key = buf.slice(keyStart + 1, i);
              keyStart = -1;
            } else if (valIsString && valStart >= 0) {
              emit(i + 1);
            }
          }
        }
        i++;
        continue;
      }

      if (depth === 1) {
        if (c === '"') {
          if (key === null) keyStart = i;
          else if (valStart < 0) {
            valStart = i;
            valIsString = true;
          }
          inStr = true;
        } else if (c === '{' || c === '[') {
          if (key !== null && valStart < 0) valStart = i;
          depth++;
        } else if (c === '}') {
          if (valStart >= 0 && !valIsString) emit(i);
          finished = true;
          i = buf.length;
          break;
        } else if (c === ',') {
          if (valStart >= 0 && !valIsString) emit(i);
        } else if (key !== null && valStart < 0 && !/\s|:/.test(c)) {
          valStart = i; // number / true / false / null
          valIsString = false;
        }
      } else if (c === '"') {
        inStr = true;
      } else if (c === '{' || c === '[') {
        depth++;
      } else if (c === '}' || c === ']') {
        depth--;
        if (depth === 1 && valStart >= 0) emit(i + 1);
      }
      i++;
    }
  }

  return { push };
}

// Tolerant parse for the final whole text (strips fences / chatter around the object)
function parseLooseJson(text) {
  if (typeof text !== 'string') return null;
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

module.exports = { createSectionStream, parseLooseJson };